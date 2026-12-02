package com.novabank.novapay.presentation.officer;

import static org.junit.Assert.assertEquals;

import com.novabank.novapay.R;
import com.novabank.novapay.domain.model.audit.AuditLog;

import org.junit.Test;

import java.time.Instant;
import java.util.Collections;

public class AuditLogLabelsTest {
    @Test
    public void reviewReadsLegacyDecisionAndShowsVietnameseStatus() {
        AuditLog log = new AuditLog("log", "officer", "EKYC_REVIEW", "customer",
                "previousStatus: PENDING • decision: VERIFIED", Instant.EPOCH);

        assertEquals("PENDING", log.getDetail("previousStatus"));
        assertEquals(R.string.officer_audit_status_verified, AuditLogLabels.status(AuditLogLabels.result(log)));
    }

    @Test
    public void reviewUsesStructuredDecisionAndPhotoRequestIsPending() {
        AuditLog denied = new AuditLog("a", "officer", "EKYC_REVIEW", "customer",
                "decision: REJECTED", Collections.singletonMap("decision", "REJECTED"), Instant.EPOCH);
        AuditLog requested = new AuditLog("b", "customer", "EKYC_PHOTO_UPDATE_REQUEST", "customer",
                "authMethod: BIOMETRIC", Instant.EPOCH);

        assertEquals("REJECTED", AuditLogLabels.result(denied));
        assertEquals("PENDING", AuditLogLabels.result(requested));
        assertEquals(R.drawable.bg_np_badge_pending, AuditLogLabels.statusBackground(AuditLogLabels.result(requested)));
    }
}
