package com.novabank.novapay.presentation.officer;

import android.content.Context;

import androidx.annotation.DrawableRes;
import androidx.annotation.StringRes;

import com.novabank.novapay.R;
import com.novabank.novapay.domain.model.audit.AuditLog;

final class AuditLogLabels {
    private AuditLogLabels() {
    }

    @StringRes
    static int action(String action) {
        return switch (action) {
            case "EKYC_REVIEW" -> R.string.officer_audit_ekyc_review;
            case "EKYC_PHOTO_UPDATE_REQUEST" -> R.string.officer_audit_ekyc_photo;
            case "EKYC_COUNTER_SUBMIT" -> R.string.officer_audit_ekyc_counter;
            case "CREATE_CUSTOMER" -> R.string.officer_audit_customer_create;
            case "UPDATE_CUSTOMER" -> R.string.officer_audit_customer_update;
            case "LOCK_CUSTOMER" -> R.string.officer_audit_customer_lock;
            case "UNLOCK_CUSTOMER" -> R.string.officer_audit_customer_unlock;
            case "UPSERT_INTEREST_RATE" -> R.string.officer_audit_rate_update;
            default -> R.string.officer_audit_other_action;
        };
    }

    static String result(AuditLog log) {
        return switch (log.getAction()) {
            case "EKYC_REVIEW" -> log.getDetail("decision");
            case "EKYC_PHOTO_UPDATE_REQUEST", "EKYC_COUNTER_SUBMIT" -> "PENDING";
            case "LOCK_CUSTOMER" -> "LOCKED";
            case "UNLOCK_CUSTOMER" -> "ACTIVE";
            default -> "";
        };
    }

    @StringRes
    static int status(String status) {
        return switch (status) {
            case "VERIFIED" -> R.string.officer_audit_status_verified;
            case "PENDING" -> R.string.officer_audit_status_pending;
            case "REJECTED" -> R.string.officer_audit_status_rejected;
            case "LOCKED" -> R.string.officer_audit_status_locked;
            case "ACTIVE" -> R.string.officer_audit_status_active;
            case "NONE" -> R.string.officer_audit_status_unverified;
            default -> R.string.officer_audit_unknown;
        };
    }

    @DrawableRes
    static int statusBackground(String status) {
        return switch (status) {
            case "VERIFIED", "ACTIVE" -> R.drawable.bg_np_badge_verified;
            case "PENDING" -> R.drawable.bg_np_badge_pending;
            case "REJECTED", "LOCKED" -> R.drawable.bg_np_badge_locked;
            default -> R.drawable.bg_np_badge_neutral;
        };
    }

    static String targetName(Context context, AuditLog log) {
        if ("UPSERT_INTEREST_RATE".equals(log.getAction()) && !log.getDetail("termMonths").isEmpty()) {
            return context.getString(R.string.officer_audit_rate_term, log.getDetail("termMonths"));
        }
        String name = log.getDetail("targetName");
        return name.isEmpty() ? log.getDetail("fullName") : name;
    }

    static String shortId(String id) {
        int visibleLength = 9;
        return id.length() > visibleLength ? "…" + id.substring(id.length() - visibleLength) : id;
    }

    static String valueOrUnknown(Context context, String value) {
        return value.trim().isEmpty() ? context.getString(R.string.officer_audit_unknown) : value;
    }
}
