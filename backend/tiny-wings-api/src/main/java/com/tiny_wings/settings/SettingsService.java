package com.tiny_wings.settings;

import com.tiny_wings.activity.ActivityRepository;
import com.tiny_wings.activity.dto.ActivityResponse;
import com.tiny_wings.ai.AiConversation;
import com.tiny_wings.ai.AiConversationRepository;
import com.tiny_wings.ai.AiMessageRepository;
import com.tiny_wings.ai.dto.AiDtos.AiConversationDetailResponse;
import com.tiny_wings.appointment.AppointmentRepository;
import com.tiny_wings.appointment.dto.AppointmentResponse;
import com.tiny_wings.auth.RefreshTokenRepository;
import com.tiny_wings.baby.Baby;
import com.tiny_wings.baby.BabyRepository;
import com.tiny_wings.baby.dto.BabyResponse;
import com.tiny_wings.catalog.WishlistItemRepository;
import com.tiny_wings.settings.dto.SettingsDtos.SavedProductExport;
import com.tiny_wings.common.exception.BadRequestException;
import com.tiny_wings.common.exception.ResourceNotFoundException;
import com.tiny_wings.common.storage.StorageService;
import com.tiny_wings.common.util.TextUtils;
import com.tiny_wings.growth.GrowthRepository;
import com.tiny_wings.growth.dto.GrowthRecordResponse;
import com.tiny_wings.health.HealthRecordRepository;
import com.tiny_wings.health.dto.HealthRecordResponse;
import com.tiny_wings.memory.Memory;
import com.tiny_wings.memory.MemoryRepository;
import com.tiny_wings.memory.dto.MemoryResponse;
import com.tiny_wings.milestone.MilestoneRepository;
import com.tiny_wings.milestone.dto.MilestoneResponse;
import com.tiny_wings.notification.NotificationPreference;
import com.tiny_wings.notification.NotificationRepository;
import com.tiny_wings.notification.NotificationService;
import com.tiny_wings.notification.dto.NotificationPreferencesRequest;
import com.tiny_wings.notification.dto.NotificationPreferencesResponse;
import com.tiny_wings.notification.dto.NotificationResponse;
import com.tiny_wings.parent.Parent;
import com.tiny_wings.parent.ParentRepository;
import com.tiny_wings.parent.ParentService;
import com.tiny_wings.parent.dto.ParentProfileResponse;
import com.tiny_wings.security.SecurityUtils;
import com.tiny_wings.settings.dto.SettingsDtos.AccountExportResponse;
import com.tiny_wings.settings.dto.SettingsDtos.BabyExportBundle;
import com.tiny_wings.settings.dto.SettingsDtos.DeleteAccountRequest;
import com.tiny_wings.settings.dto.SettingsDtos.SettingsPreferencesResponse;
import com.tiny_wings.settings.dto.SettingsDtos.UpdateSettingsPreferencesRequest;
import com.tiny_wings.user.User;
import com.tiny_wings.user.UserRepository;
import com.tiny_wings.vaccination.VaccinationService;
import jakarta.persistence.EntityManager;
import java.time.DateTimeException;
import java.time.Instant;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SettingsService {

    public static final String DELETE_CONFIRMATION_TEXT = "DELETE MY ACCOUNT";

    private final ParentService parentService;
    private final ParentRepository parentRepository;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final NotificationService notificationService;
    private final NotificationRepository notificationRepository;
    private final BabyRepository babyRepository;
    private final GrowthRepository growthRepository;
    private final VaccinationService vaccinationService;
    private final MilestoneRepository milestoneRepository;
    private final ActivityRepository activityRepository;
    private final HealthRecordRepository healthRecordRepository;
    private final AppointmentRepository appointmentRepository;
    private final MemoryRepository memoryRepository;
    private final AiConversationRepository aiConversationRepository;
    private final AiMessageRepository aiMessageRepository;
    private final StorageService storageService;
    private final PasswordEncoder passwordEncoder;
    private final WishlistItemRepository wishlist;
    private final EntityManager entityManager;

    public SettingsService(
            ParentService parentService,
            ParentRepository parentRepository,
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            NotificationService notificationService,
            NotificationRepository notificationRepository,
            BabyRepository babyRepository,
            GrowthRepository growthRepository,
            VaccinationService vaccinationService,
            MilestoneRepository milestoneRepository,
            ActivityRepository activityRepository,
            HealthRecordRepository healthRecordRepository,
            AppointmentRepository appointmentRepository,
            MemoryRepository memoryRepository,
            AiConversationRepository aiConversationRepository,
            AiMessageRepository aiMessageRepository,
            StorageService storageService,
            PasswordEncoder passwordEncoder,
            WishlistItemRepository wishlist,
            EntityManager entityManager
    ) {
        this.parentService = parentService;
        this.parentRepository = parentRepository;
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.notificationService = notificationService;
        this.notificationRepository = notificationRepository;
        this.babyRepository = babyRepository;
        this.growthRepository = growthRepository;
        this.vaccinationService = vaccinationService;
        this.milestoneRepository = milestoneRepository;
        this.activityRepository = activityRepository;
        this.healthRecordRepository = healthRecordRepository;
        this.appointmentRepository = appointmentRepository;
        this.memoryRepository = memoryRepository;
        this.aiConversationRepository = aiConversationRepository;
        this.aiMessageRepository = aiMessageRepository;
        this.storageService = storageService;
        this.passwordEncoder = passwordEncoder;
        this.wishlist = wishlist;
        this.entityManager = entityManager;
    }

    @Transactional
    public SettingsPreferencesResponse getPreferences() {
        Parent parent = parentService.getCurrentParentEntity();
        NotificationPreference notifPref = notificationService.getOrCreatePreference(parent);
        return toPreferencesResponse(parent, notifPref);
    }

    @Transactional
    public SettingsPreferencesResponse updatePreferences(UpdateSettingsPreferencesRequest request) {
        Parent parent = parentService.getCurrentParentEntity();
        NotificationPreference existingNotifPref = notificationService.getOrCreatePreference(parent);

        if (request.preferredUnits() != null) {
            parent.setPreferredUnits(request.preferredUnits().trim().toUpperCase());
        }
        String timezone = TextUtils.trimToNull(request.timezone());
        if (timezone != null) {
            try {
                ZoneId.of(timezone);
            } catch (DateTimeException ex) {
                throw new BadRequestException("Unsupported timezone: " + timezone);
            }
            parent.setTimezone(timezone);
        }
        if (request.aiConsentGiven() != null) {
            parent.setAiConsentGiven(request.aiConsentGiven());
        }
        parentRepository.save(parent);

        boolean vaxEnabled = request.vaccinationRemindersEnabled() != null
                ? request.vaccinationRemindersEnabled()
                : existingNotifPref.isVaccinationRemindersEnabled();
        boolean apptEnabled = request.appointmentRemindersEnabled() != null
                ? request.appointmentRemindersEnabled()
                : existingNotifPref.isAppointmentRemindersEnabled();
        boolean milestoneEnabled = request.milestoneRemindersEnabled() != null
                ? request.milestoneRemindersEnabled()
                : existingNotifPref.isMilestoneRemindersEnabled();
        int leadDays = request.reminderLeadDays() != null
                ? request.reminderLeadDays()
                : existingNotifPref.getReminderLeadDays();

        NotificationPreferencesResponse updatedNotifPref = notificationService.updatePreferences(
                new NotificationPreferencesRequest(vaxEnabled, apptEnabled, milestoneEnabled, leadDays)
        );

        return new SettingsPreferencesResponse(
                parent.getPreferredUnits(),
                parent.getTimezone(),
                parent.isAiConsentGiven(),
                updatedNotifPref.vaccinationRemindersEnabled(),
                updatedNotifPref.appointmentRemindersEnabled(),
                updatedNotifPref.milestoneRemindersEnabled(),
                updatedNotifPref.reminderLeadDays()
        );
    }

    @Transactional
    public AccountExportResponse exportAccountData() {
        Parent parent = parentService.getCurrentParentEntity();
        SettingsPreferencesResponse preferences = toPreferencesResponse(
                parent,
                notificationService.getOrCreatePreference(parent)
        );

        List<Baby> babies = babyRepository.findByParentIdOrderByCreatedAtAsc(parent.getId());
        List<BabyExportBundle> babyBundles = new ArrayList<>();
        for (Baby baby : babies) {
            Long babyId = baby.getId();
            babyBundles.add(new BabyExportBundle(
                    BabyResponse.from(baby),
                    growthRepository.findByBabyIdOrderByMeasurementDateAscCreatedAtAsc(babyId).stream()
                            .map(GrowthRecordResponse::from).toList(),
                    vaccinationService.list(babyId, null, null),
                    milestoneRepository.findByBabyIdOrderByCreatedAtDesc(babyId).stream()
                            .map(MilestoneResponse::from).toList(),
                    activityRepository.findByBabyIdOrderByStartTimeDescCreatedAtDesc(babyId).stream()
                            .map(ActivityResponse::from).toList(),
                    healthRecordRepository.findByBabyIdOrderByRecordDateDescCreatedAtDesc(babyId).stream()
                            .map(HealthRecordResponse::from).toList(),
                    appointmentRepository.findByBabyIdOrderByAppointmentTimeAscCreatedAtAsc(babyId).stream()
                            .map(AppointmentResponse::from).toList(),
                    memoryRepository.findByBabyIdOrderByMemoryDateDescCreatedAtDesc(babyId).stream()
                            .map(MemoryResponse::from).toList()
            ));
        }

        List<NotificationResponse> notifications = notificationRepository
                .findByParentIdAndDismissedFalseOrderByCreatedAtDesc(parent.getId())
                .stream()
                .map(NotificationResponse::from)
                .toList();

        List<AiConversation> conversations =
                aiConversationRepository.findByParentIdOrderByUpdatedAtDescIdDesc(parent.getId());
        List<AiConversationDetailResponse> aiHistory = conversations.stream()
                .map(conv -> AiConversationDetailResponse.from(
                        conv,
                        aiMessageRepository.findByConversationIdOrderByCreatedAtAscIdAsc(conv.getId())
                ))
                .toList();

        return new AccountExportResponse(
                Instant.now(),
                ParentProfileResponse.from(parent),
                preferences,
                babyBundles,
                notifications,
                aiHistory,
                wishlist.findAllByParentIdWithProduct(parent.getId()).stream()
                        .map(item -> new SavedProductExport(item.getProduct().getId(), item.getProduct().getTitle(),
                                item.getNotes(), item.getCreatedAt()))
                        .toList()
        );
    }

    @Transactional
    public void deleteAccount(DeleteAccountRequest request) {
        String confirmation = TextUtils.trimToNull(request.confirmation());
        if (!DELETE_CONFIRMATION_TEXT.equals(confirmation)) {
            throw new BadRequestException("Type " + DELETE_CONFIRMATION_TEXT + " to confirm permanent deletion");
        }

        Long userId = SecurityUtils.currentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }

        Parent parent = parentService.getCurrentParentEntity();
        List<String> storedPhotoKeys = new ArrayList<>();
        for (Baby baby : babyRepository.findByParentIdOrderByCreatedAtAsc(parent.getId())) {
            if (baby.getPhotoKey() != null && !baby.getPhotoKey().isBlank()) {
                storedPhotoKeys.add(baby.getPhotoKey());
            }
            for (Memory memory : memoryRepository.findByBabyIdOrderByMemoryDateDescCreatedAtDesc(baby.getId())) {
                if (memory.getPhotoKey() != null && !memory.getPhotoKey().isBlank()) {
                    storedPhotoKeys.add(memory.getPhotoKey());
                }
            }
        }

        refreshTokenRepository.revokeAllByUserId(userId);
        entityManager.flush();
        entityManager.clear();

        userRepository.deleteById(userId);
        entityManager.flush();

        for (String key : storedPhotoKeys) {
            storageService.delete(key);
        }
    }

    private SettingsPreferencesResponse toPreferencesResponse(Parent parent, NotificationPreference notifPref) {
        return new SettingsPreferencesResponse(
                parent.getPreferredUnits(),
                parent.getTimezone(),
                parent.isAiConsentGiven(),
                notifPref.isVaccinationRemindersEnabled(),
                notifPref.isAppointmentRemindersEnabled(),
                notifPref.isMilestoneRemindersEnabled(),
                notifPref.getReminderLeadDays()
        );
    }
}
