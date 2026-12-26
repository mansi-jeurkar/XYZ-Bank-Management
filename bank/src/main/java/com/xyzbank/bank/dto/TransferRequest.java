package com.xyzbank.bank.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record TransferRequest(@NotBlank String from, @NotBlank String to,
        @NotNull @Positive BigDecimal amount) {
}
