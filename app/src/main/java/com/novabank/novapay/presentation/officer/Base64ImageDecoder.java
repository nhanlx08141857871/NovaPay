package com.novabank.novapay.presentation.officer;

import android.graphics.Bitmap;

import androidx.annotation.Nullable;

import com.novabank.novapay.core.util.ImageCompressor;

final class Base64ImageDecoder {

    private Base64ImageDecoder() {
    }

    @Nullable
    static Bitmap decode(@Nullable String rawBase64, int maxDimensionPx) {
        return ImageCompressor.decodeBase64Bitmap(rawBase64, maxDimensionPx);
    }
}
