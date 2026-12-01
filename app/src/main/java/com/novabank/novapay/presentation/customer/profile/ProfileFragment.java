package com.novabank.novapay.presentation.customer.profile;

import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.net.Uri;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.lifecycle.ViewModelProvider;
import androidx.navigation.NavOptions;
import androidx.navigation.fragment.NavHostFragment;

import com.novabank.novapay.R;
import com.novabank.novapay.core.common.Constants;
import com.novabank.novapay.core.ui.BaseFragment;
import com.novabank.novapay.core.ui.StateLayoutHelper;
import com.novabank.novapay.core.util.ImageCompressor;
import com.novabank.novapay.databinding.FragmentProfileBinding;
import com.novabank.novapay.domain.model.user.EkycStatus;
import com.novabank.novapay.domain.model.user.User;
import com.novabank.novapay.domain.model.user.UserRole;

import java.util.Objects;

import dagger.hilt.android.AndroidEntryPoint;
import io.reactivex.rxjava3.android.schedulers.AndroidSchedulers;
import io.reactivex.rxjava3.core.Single;
import io.reactivex.rxjava3.disposables.CompositeDisposable;
import io.reactivex.rxjava3.schedulers.Schedulers;

@AndroidEntryPoint
public class ProfileFragment extends BaseFragment<FragmentProfileBinding> {

    private ProfileViewModel viewModel;
    private StateLayoutHelper stateLayoutHelper;
    private String lastBoundUid;
    private String lastRenderedAvatarUrl;
    private boolean avatarActionEnabled = false;
    private final CompositeDisposable viewDisposables = new CompositeDisposable();

    private final ActivityResultLauncher<PickVisualMediaRequest> pickAvatarLauncher =
            registerForActivityResult(new ActivityResultContracts.PickVisualMedia(), this::onAvatarPicked);

    @NonNull
    @Override
    protected FragmentProfileBinding inflateBinding(
            @NonNull LayoutInflater inflater,
            @Nullable ViewGroup container
    ) {
        return FragmentProfileBinding.inflate(inflater, container, false);
    }

    @Override
    protected void setupViews() {
        viewModel = new ViewModelProvider(this).get(ProfileViewModel.class);
        FragmentProfileBinding b = getBinding();

        stateLayoutHelper = new StateLayoutHelper(
                b.contentContainer,
                b.stateLoading,
                b.stateEmpty,
                b.stateError,
                () -> viewModel.loadProfile()
        );

        b.btnBack.setOnClickListener(v -> NavHostFragment.findNavController(this).popBackStack());
        b.btnStartEkyc.setOnClickListener(v -> navigateDeepLink(Constants.DEEPLINK_EKYC));
        b.btnSecuritySettings.setOnClickListener(v -> navigateDeepLink(Constants.DEEPLINK_SECURITY));
        View.OnClickListener avatarClickListener = v -> launchAvatarPicker();
        b.layoutAvatarPicker.setOnClickListener(avatarClickListener);
        b.btnChangeAvatar.setOnClickListener(avatarClickListener);
        b.btnSaveProfile.setOnClickListener(v -> {
            String phone = b.etPhone.getText() != null ? b.etPhone.getText().toString() : "";
            String address = b.etAddress.getText() != null ? b.etAddress.getText().toString() : "";
            viewModel.saveProfile(phone, address);
        });
        b.btnLogout.setOnClickListener(v -> {
            viewModel.signOut();
            NavOptions options = new NavOptions.Builder()
                    .setPopUpTo(R.id.nav_graph, true)
                    .setLaunchSingleTop(true)
                    .build();
            NavHostFragment.findNavController(this).navigate(R.id.loginFragment, null, options);
        });

        viewModel.loadProfile();
    }

    @Override
    protected void observeViewModel() {
        viewModel.getUiState().observe(getViewLifecycleOwner(), state -> {
            if (state == null) {
                return;
            }
            stateLayoutHelper.render(state);
            ProfileUiState data = state.getData();
            if (data != null && data.getUser() != null) {
                renderProfile(data.getUser(), data.isSaving());
            }
        });

        viewModel.getMessageResEvent().observe(getViewLifecycleOwner(), resId -> {
            if (resId != null) {
                showSnackbar(getString(resId));
            }
        });

        viewModel.getMessageTextEvent().observe(getViewLifecycleOwner(), msg -> {
            if (msg != null && !msg.isEmpty()) {
                showSnackbar(msg);
            }
        });
    }

    private void renderProfile(@NonNull User user, boolean isSaving) {
        FragmentProfileBinding b = getBinding();
        b.tvFullName.setText(user.getFullName());
        b.tvEmail.setText(user.getEmail());
        b.tvNationalId.setText(user.getNationalId());
        b.tvDob.setText(user.getDob());
        b.tvRole.setText(
                user.getRole() == UserRole.OFFICER
                        ? R.string.core_profile_role_officer
                        : R.string.core_profile_role_customer
        );

        EkycStatus ekycStatus = user.getEkyc().getStatus();
        if (ekycStatus == EkycStatus.VERIFIED) {
            b.tvEkycStatus.setText(R.string.core_profile_ekyc_verified);
            b.tvEkycStatus.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_verified_badge));
            b.tvEkycStatus.setBackgroundResource(R.drawable.bg_np_badge_verified);
            b.btnStartEkyc.setVisibility(View.GONE);
        } else if (ekycStatus == EkycStatus.PENDING) {
            b.tvEkycStatus.setText(R.string.core_profile_ekyc_pending);
            b.tvEkycStatus.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_warning_pending));
            b.tvEkycStatus.setBackgroundResource(R.drawable.bg_np_badge_pending);
            b.btnStartEkyc.setVisibility(View.GONE);
        } else if (ekycStatus == EkycStatus.REJECTED) {
            b.tvEkycStatus.setText(R.string.core_profile_ekyc_rejected);
            b.tvEkycStatus.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_expense_negative));
            b.tvEkycStatus.setBackgroundResource(R.drawable.bg_np_badge_locked);
            b.btnStartEkyc.setVisibility(user.getRole() == UserRole.CUSTOMER ? View.VISIBLE : View.GONE);
        } else {
            b.tvEkycStatus.setText(R.string.core_profile_ekyc_unverified);
            b.tvEkycStatus.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_warning_pending));
            b.tvEkycStatus.setBackgroundResource(R.drawable.bg_np_badge_pending);
            b.btnStartEkyc.setVisibility(user.getRole() == UserRole.CUSTOMER ? View.VISIBLE : View.GONE);
        }

        if (!user.getUid().equals(lastBoundUid)) {
            lastBoundUid = user.getUid();
            b.etPhone.setText(user.getPhone());
            b.etAddress.setText(user.getAddress());
        }

        String avatarValue = user.getAvatarUrl();
        if (!Objects.equals(avatarValue, lastRenderedAvatarUrl)) {
            lastRenderedAvatarUrl = avatarValue;
            bindAvatarImage(b, avatarValue);
        }

        boolean active = user.isActive();
        avatarActionEnabled = active && !isSaving;
        b.etPhone.setEnabled(active && !isSaving);
        b.etAddress.setEnabled(active && !isSaving);
        b.layoutAvatarPicker.setEnabled(avatarActionEnabled);
        b.btnChangeAvatar.setEnabled(avatarActionEnabled);
        b.btnSaveProfile.setEnabled(active && !isSaving);
        b.btnSecuritySettings.setVisibility(user.getRole() == UserRole.CUSTOMER ? View.VISIBLE : View.GONE);
        b.tvLockedNotice.setVisibility(active ? View.GONE : View.VISIBLE);
    }

    private void launchAvatarPicker() {
        if (!avatarActionEnabled) {
            return;
        }
        pickAvatarLauncher.launch(new PickVisualMediaRequest.Builder()
                .setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE)
                .build());
    }

    private void onAvatarPicked(@Nullable Uri uri) {
        if (uri == null || !isAdded()) {
            return;
        }
        viewDisposables.add(
                Single.fromCallable(() -> ImageCompressor.compressUriToAvatarDataUrl(
                                requireContext().getContentResolver(),
                                uri
                        ))
                        .subscribeOn(Schedulers.io())
                        .observeOn(AndroidSchedulers.mainThread())
                        .subscribe(
                                dataUrl -> {
                                    if (isAdded()) {
                                        viewModel.updateAvatar(dataUrl);
                                    }
                                },
                                throwable -> {
                                    if (isAdded()) {
                                        showSnackbar(getString(R.string.core_profile_avatar_invalid));
                                    }
                                }
                        )
        );
    }

    private void bindAvatarImage(@NonNull FragmentProfileBinding b, @Nullable String avatarValue) {
        Bitmap avatarBitmap = ImageCompressor.decodeBase64Bitmap(avatarValue, 256);
        if (avatarBitmap != null) {
            b.ivProfileAvatar.setPadding(0, 0, 0, 0);
            b.ivProfileAvatar.setImageTintList(null);
            b.ivProfileAvatar.setImageBitmap(avatarBitmap);
            return;
        }
        int padPx = Math.round(16f * getResources().getDisplayMetrics().density);
        b.ivProfileAvatar.setPadding(padPx, padPx, padPx, padPx);
        b.ivProfileAvatar.setImageTintList(ColorStateList.valueOf(
                ContextCompat.getColor(requireContext(), R.color.np_accent_emerald)
        ));
        b.ivProfileAvatar.setImageResource(R.drawable.ic_np_user);
    }

    @Override
    public void onDestroyView() {
        viewDisposables.clear();
        lastRenderedAvatarUrl = null;
        super.onDestroyView();
    }
}
