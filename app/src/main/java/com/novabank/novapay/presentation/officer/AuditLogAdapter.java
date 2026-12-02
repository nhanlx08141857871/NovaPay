package com.novabank.novapay.presentation.officer;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.novabank.novapay.R;
import com.novabank.novapay.core.util.DateUtils;
import com.novabank.novapay.databinding.ItemAuditLogBinding;
import com.novabank.novapay.domain.model.audit.AuditLog;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.function.Consumer;

final class AuditLogAdapter extends ListAdapter<AuditLogAdapter.Row, AuditLogAdapter.ViewHolder> {

    private static final DateTimeFormatter TIME_FORMAT =
            DateTimeFormatter.ofPattern("HH:mm").withZone(DateUtils.VIETNAM_ZONE);

    record Row(AuditLog log, boolean showDate) {}

    private static final DiffUtil.ItemCallback<Row> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<>() {
                @Override
                public boolean areItemsTheSame(@NonNull Row oldItem, @NonNull Row newItem) {
                    return oldItem.log().getLogId().equals(newItem.log().getLogId());
                }

                @Override
                public boolean areContentsTheSame(@NonNull Row oldItem, @NonNull Row newItem) {
                    return oldItem.equals(newItem);
                }
            };

    private final Consumer<AuditLog> onLogSelected;

    AuditLogAdapter(Consumer<AuditLog> onLogSelected) {
        super(DIFF_CALLBACK);
        this.onLogSelected = onLogSelected;
    }

    void submitLogs(List<AuditLog> logs) {
        List<Row> rows = new ArrayList<>(logs.size());
        LocalDate previousDate = null;
        for (AuditLog log : logs) {
            LocalDate date = log.getCreatedAt() == null
                    ? null : log.getCreatedAt().atZone(DateUtils.VIETNAM_ZONE).toLocalDate();
            rows.add(new Row(log, rows.isEmpty() || !Objects.equals(previousDate, date)));
            previousDate = date;
        }
        submitList(rows);
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemAuditLogBinding binding = ItemAuditLogBinding.inflate(
                LayoutInflater.from(parent.getContext()),
                parent,
                false
        );
        return new ViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Row row = getItem(position);
        holder.bind(row);
        holder.binding.cardAuditEvent.setOnClickListener(v -> onLogSelected.accept(row.log()));
    }

    static final class ViewHolder extends RecyclerView.ViewHolder {
        private final ItemAuditLogBinding binding;

        ViewHolder(ItemAuditLogBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        void bind(Row row) {
            AuditLog log = row.log();
            Context context = binding.getRoot().getContext();
            binding.tvAuditDate.setVisibility(row.showDate() ? View.VISIBLE : View.GONE);
            if (row.showDate()) {
                binding.tvAuditDate.setText(log.getCreatedAt() == null
                        ? context.getString(R.string.officer_audit_no_date)
                        : DateUtils.formatDate(log.getCreatedAt()));
            }
            binding.tvAuditAction.setText(AuditLogLabels.action(log.getAction()));
            binding.tvAuditTimestamp.setText(log.getCreatedAt() == null
                    ? "" : TIME_FORMAT.format(log.getCreatedAt()));

            String target = AuditLogLabels.targetName(context, log);
            if (target.isEmpty()) {
                target = AuditLogLabels.shortId(log.getTargetId());
                if (!target.isEmpty() && !"UPSERT_INTEREST_RATE".equals(log.getAction())) {
                    target = context.getString(R.string.officer_audit_customer_id, target);
                }
            }
            binding.tvAuditTarget.setText(target);
            binding.tvAuditTarget.setVisibility(target.isEmpty() ? View.GONE : View.VISIBLE);

            String result = AuditLogLabels.result(log);
            binding.tvAuditStatus.setVisibility(result.isEmpty() ? View.GONE : View.VISIBLE);
            binding.tvAuditStatus.setText(AuditLogLabels.status(result));
            binding.tvAuditStatus.setBackgroundResource(AuditLogLabels.statusBackground(result));
        }
    }
}
