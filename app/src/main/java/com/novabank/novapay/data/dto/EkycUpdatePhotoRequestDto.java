package com.novabank.novapay.data.dto;

import com.google.gson.annotations.SerializedName;

public final class EkycUpdatePhotoRequestDto {

    @SerializedName("imageBase64")
    private final String imageBase64;

    @SerializedName("biometricPassed")
    private final boolean biometricPassed;

    @SerializedName("transactionPin")
    private final String transactionPin;

    public EkycUpdatePhotoRequestDto(
            String imageBase64,
            boolean biometricPassed,
            String transactionPin
    ) {
        this.imageBase64 = imageBase64;
        this.biometricPassed = biometricPassed;
        this.transactionPin = transactionPin;
    }

    public String getImageBase64() {
        return imageBase64;
    }

    public boolean isBiometricPassed() {
        return biometricPassed;
    }

    public String getTransactionPin() {
        return transactionPin;
    }
}
