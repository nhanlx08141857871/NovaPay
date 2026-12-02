package com.novabank.novapay.data.dto;

import com.google.gson.annotations.SerializedName;

public final class SettleSavingRequestDto {

    @SerializedName("toCheckingAccountId")
    private final String toCheckingAccountId;

    @SerializedName("pin")
    private final String pin;

    @SerializedName("otp")
    private final String otp;

    public SettleSavingRequestDto(String toCheckingAccountId, String pin, String otp) {
        this.toCheckingAccountId = toCheckingAccountId;
        this.pin = pin;
        this.otp = otp;
    }
}
