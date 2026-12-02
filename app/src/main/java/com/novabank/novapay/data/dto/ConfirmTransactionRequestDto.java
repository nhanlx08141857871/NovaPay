package com.novabank.novapay.data.dto;

public final class ConfirmTransactionRequestDto {

    private final String draftId;
    private final String otp;
    private final boolean biometricPassed;
    private final String transactionPin;

    public ConfirmTransactionRequestDto(String draftId, String otp, boolean biometricPassed, String transactionPin) {
        this.draftId = draftId;
        this.otp = otp;
        this.biometricPassed = biometricPassed;
        this.transactionPin = transactionPin;
    }

    public String getDraftId() {
        return draftId;
    }

    public String getOtp() {
        return otp;
    }

    public boolean isBiometricPassed() {
        return biometricPassed;
    }
}
