package com.xyzbank.bank.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import jakarta.persistence.Entity;

@Entity
public class SalaryAccount extends SavingsAccount {

    protected SalaryAccount() {
    }

    public SalaryAccount(String accountNumber, String holderName) {
        super(accountNumber, holderName);
    }

    public boolean checkInactivity() {
        if (getLastTxDate().isBefore(LocalDate.now().minusMonths(2))) {
            setFrozen(true);
        }
        return isFrozen();
    }

    @Override
    public boolean withdraw(BigDecimal amount) {
        return !checkInactivity() && super.withdraw(amount);
    }
}
