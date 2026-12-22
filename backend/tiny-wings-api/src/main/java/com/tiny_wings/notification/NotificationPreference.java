package com.tiny_wings.notification;

import com.tiny_wings.parent.Parent;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "notification_preferences")
public class NotificationPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "parent_id", nullable = false, unique = true)
    private Parent parent;

    @Column(name = "vaccination_reminders_enabled", nullable = false)
    private boolean vaccinationRemindersEnabled = true;

    @Column(name = "appointment_reminders_enabled", nullable = false)
    private boolean appointmentRemindersEnabled = true;

    @Column(name = "milestone_reminders_enabled", nullable = false)
    private boolean milestoneRemindersEnabled = true;

    @Column(name = "reminder_lead_days", nullable = false)
    private int reminderLeadDays = 3;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() {
        return id;
    }

    public Parent getParent() {
        return parent;
    }

    public void setParent(Parent parent) {
        this.parent = parent;
    }

    public boolean isVaccinationRemindersEnabled() {
        return vaccinationRemindersEnabled;
    }

    public void setVaccinationRemindersEnabled(boolean vaccinationRemindersEnabled) {
        this.vaccinationRemindersEnabled = vaccinationRemindersEnabled;
    }

    public boolean isAppointmentRemindersEnabled() {
        return appointmentRemindersEnabled;
    }

    public void setAppointmentRemindersEnabled(boolean appointmentRemindersEnabled) {
        this.appointmentRemindersEnabled = appointmentRemindersEnabled;
    }

    public boolean isMilestoneRemindersEnabled() {
        return milestoneRemindersEnabled;
    }

    public void setMilestoneRemindersEnabled(boolean milestoneRemindersEnabled) {
        this.milestoneRemindersEnabled = milestoneRemindersEnabled;
    }

    public int getReminderLeadDays() {
        return reminderLeadDays;
    }

    public void setReminderLeadDays(int reminderLeadDays) {
        this.reminderLeadDays = reminderLeadDays;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
