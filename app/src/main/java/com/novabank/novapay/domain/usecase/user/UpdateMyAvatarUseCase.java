package com.novabank.novapay.domain.usecase.user;

import com.novabank.novapay.core.common.AppResult;
import com.novabank.novapay.domain.repository.UserRepository;

import javax.inject.Inject;

import io.reactivex.rxjava3.core.Single;

public final class UpdateMyAvatarUseCase {

    private final UserRepository userRepository;

    @Inject
    public UpdateMyAvatarUseCase(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Single<AppResult<Void>> execute(String avatarDataUrlOrEmpty) {
        String normalized = avatarDataUrlOrEmpty != null ? avatarDataUrlOrEmpty.trim() : "";
        if (normalized.isEmpty() || !UpdateMyProfileUseCase.isValidAvatarValue(normalized)) {
            return Single.just(AppResult.error(
                    "INVALID_AVATAR",
                    "Ảnh đại diện không hợp lệ hoặc vượt quá dung lượng cho phép."
            ));
        }
        return userRepository.updateMyAvatar(normalized);
    }
}
