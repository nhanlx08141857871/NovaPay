package com.novabank.novapay.domain.usecase.ekyc;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import com.novabank.novapay.core.common.AppResult;
import com.novabank.novapay.domain.repository.EkycRepository;

import org.junit.Test;

import io.reactivex.rxjava3.core.Single;

public class UpdateEkycPhotoUseCaseTest {

    private String capturedPin;
    private boolean capturedBiometric;

    private final EkycRepository fakeRepo = new EkycRepository() {
        @Override
        public Single<AppResult<String>> submitEkyc(String imageBase64, String targetUid) {
            return Single.just(AppResult.success("PENDING"));
        }

        @Override
        public Single<AppResult<String>> updateEkycPhoto(
                String imageBase64,
                boolean biometricPassed,
                String transactionPin
        ) {
            capturedBiometric = biometricPassed;
            capturedPin = transactionPin;
            return Single.just(AppResult.success("PENDING"));
        }

        @Override
        public Single<AppResult<Long>> submitFaceCheck(String draftId, String imageBase64) {
            return Single.never();
        }
    };

    private final UpdateEkycPhotoUseCase useCase = new UpdateEkycPhotoUseCase(fakeRepo);

    @Test
    public void execute_rejectsMissingImageOrMissingPreAuth() {
        AppResult<String> emptyImage = useCase.execute("  ", true, null).blockingGet();
        assertTrue(emptyImage.isError());
        assertEquals("INVALID_ARGUMENT", emptyImage.getErrorCode());

        AppResult<String> noPreAuth = useCase.execute("VALID_BASE64", false, "123").blockingGet();
        assertTrue(noPreAuth.isError());
        assertEquals("BIOMETRIC_OR_PIN_REQUIRED", noPreAuth.getErrorCode());
    }

    @Test
    public void execute_allowsBiometricOrValidSixDigitPin() {
        AppResult<String> bioResult = useCase.execute(" VALID_BASE64 ", true, "").blockingGet();
        assertTrue(bioResult.isSuccess());
        assertEquals("PENDING", bioResult.getData());
        assertTrue(capturedBiometric);
        assertNull(capturedPin);

        AppResult<String> pinResult = useCase.execute("VALID_BASE64", false, " 246810 ").blockingGet();
        assertTrue(pinResult.isSuccess());
        assertEquals("PENDING", pinResult.getData());
        assertFalse(capturedBiometric);
        assertEquals("246810", capturedPin);
    }
}
