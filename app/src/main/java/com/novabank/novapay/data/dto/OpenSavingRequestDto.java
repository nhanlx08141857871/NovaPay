package com.novabank.novapay.data.dto;

import com.google.gson.annotations.SerializedName;

public final class OpenSavingRequestDto {

    @SerializedName("fromCheckingAccountId")
    private final String fromCheckingAccountId;

    @SerializedName("termMonths")
    private final int termMonths;

    @SerializedName("principalAmount")
    private final long principalAmount;

    @SerializedName("pin")
    private final String pin;

    @SerializedName("otp")
    private final String otp;

    public OpenSavingRequestDto(
            String fromCheckingAccountId,
            int termMonths,
            long principalAmount,
            String pin,
            String otp
    ) {
        this.fromCheckingAccountId = fromCheckingAccountId;
        this.termMonths = termMonths;
        this.principalAmount = principalAmount;
        this.pin = pin;
        this.otp = otp;
    }
}
