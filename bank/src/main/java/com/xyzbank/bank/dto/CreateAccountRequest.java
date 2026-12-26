package com.xyzbank.bank.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record CreateAccountRequest(
        @NotBlank String accountNumber,
        @NotBlank String holderName,
        @NotBlank String type,
        @PositiveOrZero BigDecimal overdraftLimit,
        @Positive BigDecimal loanAmount,
        @Positive BigDecimal interestRate) {
}
