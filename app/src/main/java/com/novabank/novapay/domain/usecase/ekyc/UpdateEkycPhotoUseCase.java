package com.novabank.novapay.domain.usecase.ekyc;

import com.novabank.novapay.core.common.AppResult;
import com.novabank.novapay.domain.repository.EkycRepository;

import javax.inject.Inject;

import io.reactivex.rxjava3.core.Single;

public final class UpdateEkycPhotoUseCase {

    private final EkycRepository ekycRepository;

    @Inject
    public UpdateEkycPhotoUseCase(EkycRepository ekycRepository) {
        this.ekycRepository = ekycRepository;
    }

    public Single<AppResult<String>> execute(
            String imageBase64,
            boolean biometricPassed,
            String transactionPin
    ) {
        if (imageBase64 == null || imageBase64.trim().isEmpty()) {
            return Single.just(AppResult.error(
                    "INVALID_ARGUMENT",
                    "Ảnh khuôn mặt eKYC mới không hợp lệ."
            ));
        }
        String normalizedPin = transactionPin != null ? transactionPin.trim() : "";
        if (!biometricPassed && !normalizedPin.matches("^\\d{6}$")) {
            return Single.just(AppResult.error(
                    "BIOMETRIC_OR_PIN_REQUIRED",
                    "Vui lòng xác thực sinh trắc học hoặc mã PIN giao dịch 6 số trước khi cập nhật ảnh eKYC."
            ));
        }
        return ekycRepository.updateEkycPhoto(
                imageBase64.trim(),
                biometricPassed,
                normalizedPin.isEmpty() ? null : normalizedPin
        );
    }
}
