package com.novabank.novapay.data.dto;

import com.google.gson.annotations.SerializedName;

public final class VerifyTransactionPinResponseDto {

    @SerializedName("ok")
    private boolean ok;

    public boolean isOk() {
        return ok;
    }
}
