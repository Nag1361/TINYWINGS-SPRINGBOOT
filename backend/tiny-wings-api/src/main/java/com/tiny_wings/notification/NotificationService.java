package com.tiny_wings.notification;

import com.tiny_wings.appointment.Appointment;
import com.tiny_wings.appointment.AppointmentRepository;
import com.tiny_wings.appointment.AppointmentStatus;
import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyRepository;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.milestone.Milestone;
import com.tiny_wings.milestone.MilestoneRepository;
import com.tiny_wings.milestone.MilestoneStatus;
import com.tiny_wings.notification.dto.NotificationPreferencesRequest;
import com.tiny_wings.notification.dto.NotificationPreferencesResponse;
import com.tiny_wings.notification.dto.NotificationResponse;
import com.tiny_wings.notification.dto.UnreadCountResponse;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentService;
import com.tiny_wings.security.SecurityUtils;
import com.tiny_wings.vaccination.Vaccination;
import com.tiny_wings.vaccination.VaccinationRepository;
import com.tiny_wings.vaccination.VaccinationStatus;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private static final List<NotificationType> GENERATED_TYPES = List.of(
            NotificationType.VACCINATION_DUE,
            NotificationType.VACCINATION_OVERDUE,
            NotificationType.UPCOMING_APPOINTMENT,
            NotificationType.APPOINTMENT_REMINDER,
            NotificationType.MILESTONE_REMINDER
    );
    private static final DateTimeFormatter APPT_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final NotificationRepository notificationRepository;
    private final NotificationPreferenceRepository preferenceRepository;
    private final ParentService parentService;
    private final BabyRepository babyRepository;
    private final VaccinationRepository vaccinationRepository;
    private final AppointmentRepository appointmentRepository;
    private final MilestoneRepository milestoneRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            NotificationPreferenceRepository preferenceRepository,
            ParentService parentService,
            BabyRepository babyRepository,
            VaccinationRepository vaccinationRepository,
            AppointmentRepository appointmentRepository,
            MilestoneRepository milestoneRepository
    ) {
        this.notificationRepository = notificationRepository;
        this.preferenceRepository = preferenceRepository;
        this.parentService = parentService;
        this.babyRepository = babyRepository;
        this.vaccinationRepository = vaccinationRepository;
        this.appointmentRepository = appointmentRepository;
        this.milestoneRepository = milestoneRepository;
    }

    @Transactional
    public List<NotificationResponse> list(boolean unreadOnly) {
        Parent parent = parentService.getCurrentParentEntity();
        syncRemindersForParent(parent);
        List<Notification> rows = unreadOnly
                ? notificationRepository.findByParentIdAndDismissedFalseAndReadFalseOrderByCreatedAtDesc(parent.getId())
                : notificationRepository.findByParentIdAndDismissedFalseOrderByCreatedAtDesc(parent.getId());
        return rows.stream().map(NotificationResponse::from).toList();
    }

    @Transactional
    public UnreadCountResponse getUnreadCount() {
        Parent parent = parentService.getCurrentParentEntity();
        syncRemindersForParent(parent);
        long count = notificationRepository.countByParentIdAndDismissedFalseAndReadFalse(parent.getId());
        return new UnreadCountResponse(count);
    }

    @Transactional
    public NotificationResponse markRead(Long id) {
        Long parentId = SecurityUtils.currentParentId();
        Notification notification = notificationRepository.findByIdAndParentIdAndDismissedFalse(id, parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!notification.isRead()) {
            notification.setRead(true);
            notification.setReadAt(Instant.now());
            notification = notificationRepository.save(notification);
        }
        return NotificationResponse.from(notification);
    }

    @Transactional
    public void markAllRead() {
        Long parentId = SecurityUtils.currentParentId();
        notificationRepository.markAllReadByParentId(parentId, Instant.now());
    }

    @Transactional
    public void delete(Long id) {
        Long parentId = SecurityUtils.currentParentId();
        Notification notification = notificationRepository.findByIdAndParentIdAndDismissedFalse(id, parentId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        notification.setDismissed(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public NotificationPreferencesResponse getPreferences() {
        Parent parent = parentService.getCurrentParentEntity();
        return NotificationPreferencesResponse.from(getOrCreatePreference(parent));
    }

    @Transactional
    public NotificationPreferencesResponse updatePreferences(NotificationPreferencesRequest request) {
        Parent parent = parentService.getCurrentParentEntity();
        NotificationPreference pref = getOrCreatePreference(parent);
        pref.setVaccinationRemindersEnabled(request.vaccinationRemindersEnabled());
        pref.setAppointmentRemindersEnabled(request.appointmentRemindersEnabled());
        pref.setMilestoneRemindersEnabled(request.milestoneRemindersEnabled());
        pref.setReminderLeadDays(request.reminderLeadDays());
        NotificationPreference saved = preferenceRepository.save(pref);
        syncRemindersForParent(parent);
        return NotificationPreferencesResponse.from(saved);
    }

    public NotificationPreference getOrCreatePreference(Parent parent) {
        return preferenceRepository.findByParentId(parent.getId())
                .orElseGet(() -> {
                    NotificationPreference pref = new NotificationPreference();
                    pref.setParent(parent);
                    return preferenceRepository.save(pref);
                });
    }

    private void syncRemindersForParent(Parent parent) {
        NotificationPreference pref = getOrCreatePreference(parent);
        ZoneId zone = resolveZone(parent.getTimezone());
        LocalDate today = LocalDate.now(zone);
        Instant now = Instant.now();
        int leadDays = pref.getReminderLeadDays();
        LocalDate dueHorizon = today.plusDays(leadDays);
        Instant apptHorizon = now.plus(leadDays, ChronoUnit.DAYS);

        List<Baby> babies = babyRepository.findByParentIdOrderByCreatedAtAsc(parent.getId());
        Set<String> activeKeys = new HashSet<>();

        for (Baby baby : babies) {
            if (pref.isVaccinationRemindersEnabled()) {
                syncVaccinations(parent, baby, today, dueHorizon, activeKeys);
            }
            if (pref.isAppointmentRemindersEnabled()) {
                syncAppointments(parent, baby, zone, now, apptHorizon, activeKeys);
            }
            if (pref.isMilestoneRemindersEnabled()) {
                syncMilestones(parent, baby, today, dueHorizon, activeKeys);
            }
        }

        // Remove stale generated reminders whose source record changed status, date, or preference
        List<Notification> existingGenerated = notificationRepository
                .findByParentIdAndNotificationTypeInAndDismissedFalse(parent.getId(), GENERATED_TYPES);
        for (Notification n : existingGenerated) {
            if (!activeKeys.contains(n.getDedupKey())) {
                notificationRepository.delete(n);
            }
        }
    }

    private void syncVaccinations(
            Parent parent,
            Baby baby,
            LocalDate today,
            LocalDate dueHorizon,
            Set<String> activeKeys
    ) {
        List<Vaccination> doses = vaccinationRepository.findByBabyIdOrderByScheduledDateAscCreatedAtAsc(baby.getId());
        for (Vaccination v : doses) {
            if (v.getStatus() == VaccinationStatus.COMPLETED || v.getStatus() == VaccinationStatus.CANCELLED) {
                continue;
            }
            LocalDate scheduled = v.getScheduledDate();
            if (scheduled.isBefore(today)) {
                String key = "vax:" + v.getId() + ":overdue:" + scheduled;
                activeKeys.add(key);
                ensureNotification(
                        parent,
                        baby,
                        NotificationType.VACCINATION_OVERDUE,
                        "Overdue vaccination: " + v.getVaccineName(),
                        baby.getName() + "'s " + v.getVaccineName() + " dose was scheduled for " + scheduled + ".",
                        v.getId(),
                        key
                );
            } else if (!scheduled.isAfter(dueHorizon)) {
                String key = "vax:" + v.getId() + ":due:" + scheduled;
                activeKeys.add(key);
                ensureNotification(
                        parent,
                        baby,
                        NotificationType.VACCINATION_DUE,
                        "Upcoming vaccination: " + v.getVaccineName(),
                        baby.getName() + "'s " + v.getVaccineName() + " dose is scheduled for " + scheduled + ".",
                        v.getId(),
                        key
                );
            }
        }
    }

    private void syncAppointments(
            Parent parent,
            Baby baby,
            ZoneId zone,
            Instant now,
            Instant apptHorizon,
            Set<String> activeKeys
    ) {
        List<Appointment> appts = appointmentRepository.findByBabyIdOrderByAppointmentTimeAscCreatedAtAsc(baby.getId());
        Instant reminderThreshold = now.plus(24, ChronoUnit.HOURS);
        for (Appointment a : appts) {
            if (a.getStatus() != AppointmentStatus.SCHEDULED && a.getStatus() != AppointmentStatus.RESCHEDULED) {
                continue;
            }
            Instant apptTime = a.getAppointmentTime();
            if (apptTime.isBefore(now.minus(5, ChronoUnit.MINUTES)) || apptTime.isAfter(apptHorizon)) {
                continue;
            }
            boolean within24h = !apptTime.isAfter(reminderThreshold);
            NotificationType type = within24h
                    ? NotificationType.APPOINTMENT_REMINDER
                    : NotificationType.UPCOMING_APPOINTMENT;
            String key = "appt:" + a.getId() + ":" + type.name() + ":" + apptTime.toEpochMilli();
            activeKeys.add(key);
            String formattedTime = APPT_FMT.format(apptTime.atZone(zone));
            ensureNotification(
                    parent,
                    baby,
                    type,
                    (within24h ? "Appointment soon: " : "Upcoming appointment: ") + a.getDoctorName(),
                    baby.getName() + " has a visit (" + a.getReason() + ") at " + formattedTime + ".",
                    a.getId(),
                    key
            );
        }
    }

    private void syncMilestones(
            Parent parent,
            Baby baby,
            LocalDate today,
            LocalDate dueHorizon,
            Set<String> activeKeys
    ) {
        List<Milestone> milestones = milestoneRepository.findByBabyIdOrderByCreatedAtDesc(baby.getId());
        for (Milestone m : milestones) {
            if (m.getStatus() == MilestoneStatus.ACHIEVED || m.getTargetDate() == null) {
                continue;
            }
            LocalDate target = m.getTargetDate();
            if (!target.isBefore(today) && !target.isAfter(dueHorizon)) {
                String key = "ms:" + m.getId() + ":" + target;
                activeKeys.add(key);
                ensureNotification(
                        parent,
                        baby,
                        NotificationType.MILESTONE_REMINDER,
                        "Milestone target approaching: " + m.getTitle(),
                        baby.getName() + "'s planned milestone \"" + m.getTitle() + "\" target date is " + target + ".",
                        m.getId(),
                        key
                );
            }
        }
    }

    private void ensureNotification(
            Parent parent,
            Baby baby,
            NotificationType type,
            String title,
            String message,
            Long referenceId,
            String dedupKey
    ) {
        if (notificationRepository.findByParentIdAndDedupKey(parent.getId(), dedupKey).isPresent()) {
            return;
        }
        Notification n = new Notification();
        n.setParent(parent);
        n.setBaby(baby);
        n.setNotificationType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setReferenceId(referenceId);
        n.setDedupKey(dedupKey);
        notificationRepository.save(n);
    }

    private ZoneId resolveZone(String tz) {
        if (tz == null || tz.isBlank()) {
            return ZoneOffset.UTC;
        }
        try {
            return ZoneId.of(tz.trim());
        } catch (DateTimeException ex) {
            return ZoneOffset.UTC;
        }
    }
}
