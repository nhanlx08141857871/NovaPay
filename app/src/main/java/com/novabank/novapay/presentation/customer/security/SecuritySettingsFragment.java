package com.novabank.novapay.presentation.customer.security;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.core.content.ContextCompat;
import androidx.lifecycle.ViewModelProvider;
import androidx.navigation.fragment.NavHostFragment;

import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.novabank.novapay.R;
import com.novabank.novapay.core.common.Constants;
import com.novabank.novapay.core.security.BiometricHelper;
import com.novabank.novapay.core.security.BiometricQuickLoginStore;
import com.novabank.novapay.core.ui.BaseFragment;
import com.novabank.novapay.core.ui.StateLayoutHelper;
import com.novabank.novapay.core.util.CurrencyFormatter;
import com.novabank.novapay.core.util.DateUtils;
import com.novabank.novapay.databinding.DialogBiometricEnrollBinding;
import com.novabank.novapay.databinding.DialogVerifyPinBinding;
import com.novabank.novapay.databinding.FragmentSecuritySettingsBinding;
import com.novabank.novapay.domain.model.account.Account;
import com.novabank.novapay.domain.model.account.AccountStatus;
import com.novabank.novapay.domain.model.security.SecurityStatus;
import com.novabank.novapay.domain.model.user.EkycStatus;
import com.novabank.novapay.domain.model.user.User;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import javax.inject.Inject;

import dagger.hilt.android.AndroidEntryPoint;

@AndroidEntryPoint
public class SecuritySettingsFragment extends BaseFragment<FragmentSecuritySettingsBinding> {

    @Inject
    BiometricHelper biometricHelper;

    @Inject
    BiometricQuickLoginStore biometricQuickLoginStore;

    private SecuritySettingsViewModel viewModel;
    private StateLayoutHelper stateLayoutHelper;
    private SecuritySettingsUiState latestState;
    private List<Account> boundCheckingAccounts = new ArrayList<>();
    private String lastBoundAccountId;
    private boolean updatingBiometricSwitch = false;

    @NonNull
    @Override
    protected FragmentSecuritySettingsBinding inflateBinding(
            @NonNull LayoutInflater inflater,
            @Nullable ViewGroup container
    ) {
        return FragmentSecuritySettingsBinding.inflate(inflater, container, false);
    }

    @Override
    protected void setupViews() {
        viewModel = new ViewModelProvider(this).get(SecuritySettingsViewModel.class);
        FragmentSecuritySettingsBinding b = getBinding();

        stateLayoutHelper = new StateLayoutHelper(
                b.contentContainer,
                b.stateLoading,
                b.stateEmpty,
                b.stateError,
                () -> viewModel.load()
        );

        b.btnBack.setOnClickListener(v -> NavHostFragment.findNavController(this).popBackStack());

        b.btnChangePassword.setOnClickListener(v -> {
            String currentPw = textOf(b.etCurrentPassword);
            String newPw = textOf(b.etNewPassword);
            String confirmPw = textOf(b.etConfirmPassword);
            viewModel.changePassword(currentPw, newPw, confirmPw);
        });

        b.btnSavePin.setOnClickListener(v -> {
            String currentPin = textOf(b.etCurrentPin);
            String newPin = textOf(b.etNewPin);
            String confirmPin = textOf(b.etConfirmPin);
            viewModel.saveTransactionPin(currentPin, newPin, confirmPin);
        });

        b.actvCheckingAccount.setOnItemClickListener((parent, view, position, id) -> {
            if (position >= 0 && position < boundCheckingAccounts.size()) {
                lastBoundAccountId = null;
                viewModel.selectCheckingAccount(boundCheckingAccounts.get(position).getAccountId());
            }
        });

        b.btnSaveAccountControls.setOnClickListener(v -> {
            if (latestState == null || latestState.getSelectedCheckingAccount() == null) {
                return;
            }
            Account selected = latestState.getSelectedCheckingAccount();
            boolean frozen = b.switchAccountFrozen.isChecked();
            long perTxnLimit = CurrencyFormatter.parseVndDigits(textOf(b.etPerTxnLimit));
            long dailyLimit = CurrencyFormatter.parseVndDigits(textOf(b.etDailyLimit));
            String pin = textOf(b.etControlsPin);
            viewModel.updateCheckingControls(selected.getAccountId(), frozen, perTxnLimit, dailyLimit, pin);
        });

        setupBiometricSwitch();
        b.btnUpdateEkycPhoto.setOnClickListener(v -> handleEkycActionClick());
        getParentFragmentManager().setFragmentResultListener(
                Constants.REQ_EKYC_CAPTURE,
                getViewLifecycleOwner(),
                (requestKey, result) -> viewModel.load()
        );
        viewModel.load();
    }

    private void setupBiometricSwitch() {
        FragmentSecuritySettingsBinding b = getBinding();
        boolean canAuth = biometricHelper.canAuthenticate(requireContext());
        b.switchBiometricQuickLogin.setEnabled(canAuth);
        refreshBiometricCardUi();

        b.switchBiometricQuickLogin.setOnCheckedChangeListener((buttonView, isChecked) -> {
            if (updatingBiometricSwitch) {
                return;
            }
            if (!isChecked) {
                String currentEmail = getCurrentUserEmail();
                if (biometricQuickLoginStore.isEnabledForEmail(currentEmail)) {
                    biometricQuickLoginStore.clear();
                    refreshBiometricCardUi();
                    showSnackbar(getString(R.string.core_security_biometric_disabled_success));
                } else {
                    refreshBiometricCardUi();
                }
                return;
            }
            // Revert until enrollment succeeds
            setSwitchCheckedSilently(false);
            promptBiometricEnrollment();
        });
    }

    private void promptBiometricEnrollment() {
        User currentUser = latestState != null ? latestState.getUser() : null;
        if (currentUser == null || currentUser.getEmail().isEmpty()) {
            showSnackbar(getString(R.string.core_error_network_generic));
            return;
        }
        DialogBiometricEnrollBinding dialogBinding = DialogBiometricEnrollBinding.inflate(getLayoutInflater());
        new MaterialAlertDialogBuilder(requireContext())
                .setTitle(R.string.core_security_biometric_enroll_title)
                .setView(dialogBinding.getRoot())
                .setNegativeButton(R.string.core_saving_settle_cancel, null)
                .setPositiveButton(R.string.core_security_biometric_enroll_confirm, (dialog, which) -> {
                    String password = dialogBinding.etEnrollPassword.getText() != null
                            ? dialogBinding.etEnrollPassword.getText().toString()
                            : "";
                    if (password.isEmpty()) {
                        showSnackbar(getString(R.string.core_login_empty_credentials));
                        return;
                    }
                    biometricHelper.authenticate(
                            this,
                            getString(R.string.core_login_biometric_prompt_title),
                            getString(R.string.core_login_biometric_prompt_subtitle, currentUser.getEmail()),
                            new BiometricHelper.AuthCallback() {
                                @Override
                                public void onAuthSucceeded() {
                                    boolean saved = biometricQuickLoginStore.saveCredentials(
                                            currentUser.getEmail(),
                                            password
                                    );
                                    if (saved) {
                                        refreshBiometricCardUi();
                                        showSnackbar(getString(R.string.core_security_biometric_enabled_success));
                                    } else {
                                        showSnackbar(getString(R.string.core_error_network_generic));
                                    }
                                }

                                @Override
                                public void onAuthError(int errorCode, @NonNull String message) {
                                    if (!message.isEmpty()) {
                                        showSnackbar(message);
                                    }
                                }
                            }
                    );
                })
                .show();
    }

    @Override
    protected void observeViewModel() {
        viewModel.getUiState().observe(getViewLifecycleOwner(), state -> {
            if (state == null) {
                return;
            }
            stateLayoutHelper.render(state);
            SecuritySettingsUiState data = state.getData();
            if (data != null) {
                latestState = data;
                renderUi(data);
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

        viewModel.getClearPasswordFieldsEvent().observe(getViewLifecycleOwner(), clear -> {
            if (Boolean.TRUE.equals(clear)) {
                FragmentSecuritySettingsBinding b = getBinding();
                b.etCurrentPassword.setText("");
                b.etNewPassword.setText("");
                b.etConfirmPassword.setText("");
            }
        });

        viewModel.getClearPinFieldsEvent().observe(getViewLifecycleOwner(), clear -> {
            if (Boolean.TRUE.equals(clear)) {
                FragmentSecuritySettingsBinding b = getBinding();
                b.etCurrentPin.setText("");
                b.etNewPin.setText("");
                b.etConfirmPin.setText("");
            }
        });

        viewModel.getClearControlsPinEvent().observe(getViewLifecycleOwner(), clear -> {
            if (Boolean.TRUE.equals(clear)) {
                getBinding().etControlsPin.setText("");
            }
        });

        viewModel.getPinVerifiedForEkycEvent().observe(getViewLifecycleOwner(), verifiedPin -> {
            if (verifiedPin != null && !verifiedPin.isEmpty()) {
                openEkycUpdateCamera(false, verifiedPin);
            }
        });
    }

    private void renderUi(@NonNull SecuritySettingsUiState data) {
        FragmentSecuritySettingsBinding b = getBinding();
        SecurityStatus pinStatus = data.getSecurityStatus();
        boolean hasPin = pinStatus.hasTransactionPin();

        if (hasPin) {
            b.tvPinStatusBadge.setText(R.string.core_security_pin_status_set);
            b.tvPinStatusBadge.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_verified_badge));
            b.tvPinStatusBadge.setBackgroundResource(R.drawable.bg_np_badge_verified);
        } else {
            b.tvPinStatusBadge.setText(R.string.core_security_pin_status_unset);
            b.tvPinStatusBadge.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_warning_pending));
            b.tvPinStatusBadge.setBackgroundResource(R.drawable.bg_np_badge_pending);
        }

        b.tilCurrentPin.setVisibility(hasPin ? View.VISIBLE : View.GONE);
        b.tilControlsPin.setVisibility(data.shouldShowControlsPin() ? View.VISIBLE : View.GONE);

        if (pinStatus.isPinLockedNow(Instant.now())) {
            b.tvPinLockedNotice.setVisibility(View.VISIBLE);
            b.tvPinLockedNotice.setText(getString(
                    R.string.core_security_pin_locked_notice,
                    DateUtils.formatDateTime(pinStatus.getPinLockedUntil())
            ));
        } else {
            b.tvPinLockedNotice.setVisibility(View.GONE);
        }

        refreshBiometricCardUi();
        renderEkycSection(data.getUser(), !data.isBusy());

        List<Account> checkings = data.getCheckingAccounts();
        if (checkings.isEmpty()) {
            b.tvCheckingControlsEmpty.setVisibility(View.VISIBLE);
            b.layoutCheckingControlsForm.setVisibility(View.GONE);
        } else {
            b.tvCheckingControlsEmpty.setVisibility(View.GONE);
            b.layoutCheckingControlsForm.setVisibility(View.VISIBLE);

            if (!sameCheckingList(boundCheckingAccounts, checkings)) {
                boundCheckingAccounts = new ArrayList<>(checkings);
                List<String> labels = new ArrayList<>();
                for (Account acc : boundCheckingAccounts) {
                    labels.add(getString(
                            R.string.core_open_saving_source_item,
                            acc.getAccountNumber(),
                            CurrencyFormatter.formatVnd(acc.getBalance())
                    ));
                }
                ArrayAdapter<String> adapter = new ArrayAdapter<>(
                        requireContext(),
                        android.R.layout.simple_dropdown_item_1line,
                        labels
                );
                b.actvCheckingAccount.setAdapter(adapter);
            }

            Account selected = data.getSelectedCheckingAccount();
            if (selected != null) {
                String label = getString(
                        R.string.core_open_saving_source_item,
                        selected.getAccountNumber(),
                        CurrencyFormatter.formatVnd(selected.getBalance())
                );
                if (!label.equals(b.actvCheckingAccount.getText().toString())) {
                    b.actvCheckingAccount.setText(label, false);
                }
                if (!selected.getAccountId().equals(lastBoundAccountId)) {
                    lastBoundAccountId = selected.getAccountId();
                    b.switchAccountFrozen.setChecked(selected.getStatus() == AccountStatus.FROZEN);
                    b.etPerTxnLimit.setText(String.valueOf(selected.getPerTxnLimit()));
                    b.etDailyLimit.setText(String.valueOf(selected.getDailyLimit()));
                }
            }
        }

        boolean enabled = !data.isBusy();
        b.btnChangePassword.setEnabled(enabled);
        b.btnSavePin.setEnabled(enabled);
        b.btnSaveAccountControls.setEnabled(enabled);
    }

    private void renderEkycSection(@Nullable User user, boolean notBusy) {
        FragmentSecuritySettingsBinding b = getBinding();
        if (user == null) {
            b.btnUpdateEkycPhoto.setEnabled(false);
            return;
        }
        EkycStatus ekycStatus = user.getEkyc().getStatus();
        boolean active = user.isActive();

        if (ekycStatus == EkycStatus.VERIFIED) {
            b.tvEkycStatusBadge.setText(R.string.core_profile_ekyc_verified);
            b.tvEkycStatusBadge.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_verified_badge));
            b.tvEkycStatusBadge.setBackgroundResource(R.drawable.bg_np_badge_verified);
            b.tvEkycUpdateDesc.setText(R.string.core_security_ekyc_desc_verified);
            b.btnUpdateEkycPhoto.setText(R.string.core_security_ekyc_update_action);
            b.btnUpdateEkycPhoto.setEnabled(notBusy && active);
        } else if (ekycStatus == EkycStatus.PENDING) {
            b.tvEkycStatusBadge.setText(R.string.core_profile_ekyc_pending);
            b.tvEkycStatusBadge.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_warning_pending));
            b.tvEkycStatusBadge.setBackgroundResource(R.drawable.bg_np_badge_pending);
            b.tvEkycUpdateDesc.setText(R.string.core_security_ekyc_desc_pending);
            b.btnUpdateEkycPhoto.setText(R.string.core_security_ekyc_pending_disabled);
            b.btnUpdateEkycPhoto.setEnabled(false);
        } else if (ekycStatus == EkycStatus.REJECTED) {
            b.tvEkycStatusBadge.setText(R.string.core_profile_ekyc_rejected);
            b.tvEkycStatusBadge.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_expense_negative));
            b.tvEkycStatusBadge.setBackgroundResource(R.drawable.bg_np_badge_locked);
            b.tvEkycUpdateDesc.setText(R.string.core_security_ekyc_desc_unverified);
            b.btnUpdateEkycPhoto.setText(R.string.core_security_ekyc_start_action);
            b.btnUpdateEkycPhoto.setEnabled(notBusy && active);
        } else {
            b.tvEkycStatusBadge.setText(R.string.core_profile_ekyc_unverified);
            b.tvEkycStatusBadge.setTextColor(ContextCompat.getColor(requireContext(), R.color.novapay_warning_pending));
            b.tvEkycStatusBadge.setBackgroundResource(R.drawable.bg_np_badge_pending);
            b.tvEkycUpdateDesc.setText(R.string.core_security_ekyc_desc_unverified);
            b.btnUpdateEkycPhoto.setText(R.string.core_security_ekyc_start_action);
            b.btnUpdateEkycPhoto.setEnabled(notBusy && active);
        }
    }

    private void handleEkycActionClick() {
        User user = latestState != null ? latestState.getUser() : null;
        if (user == null || !user.isActive()) {
            showSnackbar(getString(R.string.core_profile_locked_readonly));
            return;
        }
        EkycStatus status = user.getEkyc().getStatus();
        if (status == EkycStatus.VERIFIED) {
            startEkycUpdateAuthGate();
        } else if (status != EkycStatus.PENDING) {
            navigateDeepLink(Constants.DEEPLINK_EKYC);
        }
    }

    private void startEkycUpdateAuthGate() {
        if (latestState == null) {
            return;
        }
        boolean canBiometric = biometricHelper.canAuthenticate(requireContext());
        SecurityStatus pinStatus = latestState.getSecurityStatus();
        boolean hasPin = pinStatus.hasTransactionPin();

        if (!canBiometric && !hasPin) {
            showSnackbar(getString(R.string.core_security_ekyc_auth_unavailable));
            return;
        }
        if (canBiometric && hasPin) {
            CharSequence[] options = {
                    getString(R.string.core_security_ekyc_auth_biometric),
                    getString(R.string.core_security_ekyc_auth_pin)
            };
            new MaterialAlertDialogBuilder(requireContext())
                    .setTitle(R.string.core_security_ekyc_auth_title)
                    .setItems(options, (dialog, which) -> {
                        if (which == 0) {
                            authenticateBiometricForEkycUpdate();
                        } else {
                            promptTransactionPinForEkycUpdate();
                        }
                    })
                    .setNegativeButton(R.string.core_saving_settle_cancel, null)
                    .show();
            return;
        }
        if (canBiometric) {
            authenticateBiometricForEkycUpdate();
        } else {
            promptTransactionPinForEkycUpdate();
        }
    }

    private void authenticateBiometricForEkycUpdate() {
        biometricHelper.authenticate(
                this,
                getString(R.string.core_security_ekyc_auth_title),
                getString(R.string.core_security_ekyc_auth_subtitle),
                new BiometricHelper.AuthCallback() {
                    @Override
                    public void onAuthSucceeded() {
                        if (isAdded()) {
                            openEkycUpdateCamera(true, null);
                        }
                    }

                    @Override
                    public void onAuthError(int errorCode, @NonNull String message) {
                        if (isAdded() && !message.isEmpty()) {
                            showSnackbar(message);
                        }
                    }
                }
        );
    }

    private void promptTransactionPinForEkycUpdate() {
        if (latestState == null) {
            return;
        }
        SecurityStatus pinStatus = latestState.getSecurityStatus();
        if (pinStatus.isPinLockedNow(Instant.now())) {
            showSnackbar(getString(
                    R.string.core_security_pin_locked_notice,
                    DateUtils.formatDateTime(pinStatus.getPinLockedUntil())
            ));
            return;
        }
        DialogVerifyPinBinding dialogBinding = DialogVerifyPinBinding.inflate(getLayoutInflater());
        new MaterialAlertDialogBuilder(requireContext())
                .setTitle(R.string.core_security_ekyc_auth_pin)
                .setView(dialogBinding.getRoot())
                .setNegativeButton(R.string.core_saving_settle_cancel, null)
                .setPositiveButton(R.string.core_security_ekyc_auth_pin_confirm, (dialog, which) -> {
                    String pin = dialogBinding.etVerifyPin.getText() != null
                            ? dialogBinding.etVerifyPin.getText().toString()
                            : "";
                    viewModel.verifyTransactionPinForEkycUpdate(pin);
                })
                .show();
    }

    private void openEkycUpdateCamera(boolean biometricPassed, @Nullable String verifiedPin) {
        Bundle args = new Bundle();
        args.putString("mode", Constants.EKYC_MODE_UPDATE);
        args.putString(Constants.BUNDLE_EKYC_MODE, Constants.EKYC_MODE_UPDATE);
        args.putBoolean(Constants.BUNDLE_BIOMETRIC_PASSED, biometricPassed);
        if (verifiedPin != null && !verifiedPin.isEmpty()) {
            args.putString(Constants.BUNDLE_TRANSACTION_PIN, verifiedPin);
        }
        NavHostFragment.findNavController(this).navigate(R.id.ekycCaptureFragment, args);
    }

    private void refreshBiometricCardUi() {
        FragmentSecuritySettingsBinding b = getBinding();
        boolean canAuth = biometricHelper.canAuthenticate(requireContext());
        String currentEmail = getCurrentUserEmail();
        boolean enrolledForCurrentUser = biometricQuickLoginStore.isEnabledForEmail(currentEmail);

        b.switchBiometricQuickLogin.setEnabled(
                canAuth && currentEmail != null && !currentEmail.trim().isEmpty()
        );
        setSwitchCheckedSilently(canAuth && enrolledForCurrentUser);
        if (!canAuth) {
            b.tvBiometricDesc.setText(R.string.core_security_biometric_desc_unavailable);
        } else if (enrolledForCurrentUser && currentEmail != null && !currentEmail.trim().isEmpty()) {
            b.tvBiometricDesc.setText(getString(
                    R.string.core_security_biometric_desc_enrolled,
                    currentEmail.trim()
            ));
        } else {
            b.tvBiometricDesc.setText(R.string.core_security_biometric_desc_ready);
        }
    }

    @Nullable
    private String getCurrentUserEmail() {
        return (latestState != null && latestState.getUser() != null)
                ? latestState.getUser().getEmail()
                : null;
    }

    private void setSwitchCheckedSilently(boolean checked) {
        updatingBiometricSwitch = true;
        try {
            getBinding().switchBiometricQuickLogin.setChecked(checked);
        } finally {
            updatingBiometricSwitch = false;
        }
    }

    @NonNull
    private static String textOf(@NonNull com.google.android.material.textfield.TextInputEditText editText) {
        return editText.getText() != null ? editText.getText().toString() : "";
    }

    private static boolean sameCheckingList(@NonNull List<Account> a, @NonNull List<Account> b) {
        if (a.size() != b.size()) {
            return false;
        }
        for (int i = 0; i < a.size(); i++) {
            if (!a.get(i).getAccountId().equals(b.get(i).getAccountId())
                    || a.get(i).getStatus() != b.get(i).getStatus()
                    || a.get(i).getPerTxnLimit() != b.get(i).getPerTxnLimit()
                    || a.get(i).getDailyLimit() != b.get(i).getDailyLimit()) {
                return false;
            }
        }
        return true;
    }
}
