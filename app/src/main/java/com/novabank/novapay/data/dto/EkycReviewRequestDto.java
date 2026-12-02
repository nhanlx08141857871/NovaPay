package com.novabank.novapay.data.dto;

public final class EkycReviewRequestDto {
    private final String uid;
    private final String decision;
    private final String pendingReviewId;

    public EkycReviewRequestDto(String uid, String decision, String pendingReviewId) {
        this.uid = uid;
        this.decision = decision;
        this.pendingReviewId = pendingReviewId;
    }
}
