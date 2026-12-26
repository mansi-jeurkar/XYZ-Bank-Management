package com.xyzbank.bank.dto;

import java.math.BigDecimal;
import com.xyzbank.bank.model.BankAccount;

public record AccountResponse(String accountNumber, String holderName,
                              String type, BigDecimal balance, boolean frozen) {

    public static AccountResponse from(BankAccount a) {
        return new AccountResponse(a.getAccountNumber(), a.getHolderName(),
                a.getClass().getSimpleName(), a.getBalance(), a.isFrozen());
    }
}
