package com.novabank.novapay.domain.usecase.security;

import com.novabank.novapay.core.common.AppResult;
import com.novabank.novapay.domain.repository.SecurityRepository;

import javax.inject.Inject;

import io.reactivex.rxjava3.core.Single;

public final class VerifyTransactionPinUseCase {

    private final SecurityRepository securityRepository;

    @Inject
    public VerifyTransactionPinUseCase(SecurityRepository securityRepository) {
        this.securityRepository = securityRepository;
    }

    public Single<AppResult<Boolean>> execute(String pin) {
        String normalized = pin != null ? pin.trim() : "";
        if (!normalized.matches("^\\d{6}$")) {
            return Single.just(AppResult.error(
                    "INVALID_ARGUMENT",
                    "Mã PIN giao dịch phải gồm đúng 6 chữ số."
            ));
        }
        return securityRepository.verifyTransactionPin(normalized);
    }
}
