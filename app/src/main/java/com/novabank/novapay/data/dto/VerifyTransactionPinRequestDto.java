package com.novabank.novapay.data.dto;

import com.google.gson.annotations.SerializedName;

public final class VerifyTransactionPinRequestDto {

    @SerializedName("pin")
    private final String pin;

    public VerifyTransactionPinRequestDto(String pin) {
        this.pin = pin;
    }

    public String getPin() {
        return pin;
    }
}
