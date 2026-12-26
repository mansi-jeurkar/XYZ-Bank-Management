package com.xyzbank.bank.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import com.xyzbank.bank.model.TransactionType;

public record ReportRow(String transactionId, LocalDateTime dateTime,
        String accountNumber, String holderName, TransactionType type,
        BigDecimal amount, BigDecimal balanceAfter) {
}
