package com.xyzbank.bank.dto;

import java.math.BigDecimal;
import jakarta.validation.constraints.*;

public record AmountRequest(@NotNull @Positive BigDecimal amount) {
}
