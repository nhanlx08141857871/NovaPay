package com.novabank.novapay.domain.usecase.user;

import com.novabank.novapay.core.common.AppResult;
import com.novabank.novapay.core.common.Constants;
import com.novabank.novapay.domain.repository.UserRepository;

import javax.inject.Inject;

import io.reactivex.rxjava3.core.Single;

public final class UpdateMyProfileUseCase {

    private static final String PHONE_REGEX = "^(0|\\+84)[0-9]{9,10}$";
    private static final String AVATAR_URL_REGEX = "^https?://\\S+$";
    private static final String AVATAR_DATA_URI_REGEX =
            "^data:image/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$";
    private static final int MAX_REMOTE_AVATAR_URL_LENGTH = 2048;

    private final UserRepository userRepository;

    @Inject
    public UpdateMyProfileUseCase(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public Single<AppResult<Void>> execute(String phone, String address, String avatarUrl) {
        String normalizedPhone = phone != null ? phone.trim().replaceAll("[\\s.-]", "") : "";
        String normalizedAddress = address != null ? address.trim() : "";
        String normalizedAvatar = avatarUrl != null ? avatarUrl.trim() : "";

        if (!normalizedPhone.matches(PHONE_REGEX)) {
            return Single.just(AppResult.error(
                    "INVALID_PHONE",
                    "Số điện thoại phải gồm 10–11 chữ số (bắt đầu bằng 0 hoặc +84)."
            ));
        }
        if (normalizedAddress.isEmpty() || normalizedAddress.length() > 500) {
            return Single.just(AppResult.error(
                    "INVALID_ADDRESS",
                    "Địa chỉ liên hệ phải từ 1 đến 500 ký tự."
            ));
        }
        if (!isValidAvatarValue(normalizedAvatar)) {
            return Single.just(AppResult.error(
                    "INVALID_AVATAR",
                    "Ảnh đại diện không hợp lệ hoặc vượt quá dung lượng cho phép."
            ));
        }
        return userRepository.updateMyProfile(normalizedPhone, normalizedAddress, normalizedAvatar);
    }

    public static boolean isValidAvatarValue(String normalizedAvatar) {
        if (normalizedAvatar == null || normalizedAvatar.isEmpty()) {
            return true;
        }
        if (normalizedAvatar.length() > Constants.MAX_AVATAR_URL_LENGTH) {
            return false;
        }
        if (normalizedAvatar.matches(AVATAR_DATA_URI_REGEX)) {
            return true;
        }
        return normalizedAvatar.length() <= MAX_REMOTE_AVATAR_URL_LENGTH
                && normalizedAvatar.matches(AVATAR_URL_REGEX);
    }
}
