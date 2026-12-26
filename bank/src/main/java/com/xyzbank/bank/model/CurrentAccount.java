package com.xyzbank.bank.model;

import java.math.BigDecimal;
import jakarta.persistence.Entity;

@Entity
public class CurrentAccount extends BankAccount {

    private BigDecimal overdraftLimit;

    protected CurrentAccount() {
    }

    public CurrentAccount(String accountNumber, String holderName, BigDecimal overdraftLimit) {
        super(accountNumber, holderName);
        this.overdraftLimit = overdraftLimit;
    }

    @Override
    public boolean withdraw(BigDecimal amount) {
        if (isFrozen() || amount == null || amount.signum() <= 0
                || balance.subtract(amount).compareTo(overdraftLimit.negate()) < 0) {
            return false;
        }
        balance = balance.subtract(amount);
        addTransaction(new Transaction(TransactionType.DEBIT, amount, balance));
        return true;
    }

    @Override
    public void calculateInterest() {
        // Current account pe interest nahi milta
    }

    public BigDecimal getOverdraftLimit() { return overdraftLimit; }
}
