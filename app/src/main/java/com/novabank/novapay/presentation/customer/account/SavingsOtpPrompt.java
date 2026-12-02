package com.novabank.novapay.presentation.customer.account;

import android.text.InputFilter;
import android.text.InputType;
import android.widget.EditText;
import android.widget.FrameLayout;

import androidx.appcompat.app.AlertDialog;
import androidx.fragment.app.Fragment;

import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.novabank.novapay.R;

import java.util.function.Consumer;

record SavingsOtpPrompt(String message, Consumer<String> confirm, Runnable requestNewCode) {
    void show(Fragment fragment) {
        EditText input = new EditText(fragment.requireContext());
        input.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_VARIATION_PASSWORD);
        input.setFilters(new InputFilter[]{new InputFilter.LengthFilter(6)});
        input.setHint(R.string.core_saving_otp_hint);
        FrameLayout container = new FrameLayout(fragment.requireContext());
        int padding = Math.round(24 * fragment.getResources().getDisplayMetrics().density);
        container.setPadding(padding, 0, padding, 0);
        container.addView(input, new FrameLayout.LayoutParams(-1, -2));

        AlertDialog dialog = new MaterialAlertDialogBuilder(fragment.requireContext())
                .setTitle(R.string.core_saving_otp_title)
                .setMessage(message)
                .setView(container)
                .setNegativeButton(android.R.string.cancel, null)
                .setNeutralButton(R.string.core_saving_otp_resend, (d, which) -> requestNewCode.run())
                .setPositiveButton(android.R.string.ok, null)
                .show();
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> {
            String otp = input.getText().toString();
            if (!otp.matches("[0-9]{6}")) {
                input.setError(fragment.getString(R.string.core_saving_otp_format));
                return;
            }
            dialog.dismiss();
            confirm.accept(otp);
        });
    }
}
