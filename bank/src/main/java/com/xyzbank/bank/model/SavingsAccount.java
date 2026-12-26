package com.xyzbank.bank.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import jakarta.persistence.Entity;

@Entity
public class SavingsAccount extends BankAccount {

    private static final BigDecimal MIN_BALANCE = new BigDecimal("10000");
    private static final BigDecimal INTEREST_RATE = new BigDecimal("0.04");

    protected SavingsAccount() {
    }

    public SavingsAccount(String accountNumber, String holderName) {
        super(accountNumber, holderName);
    }

    @Override
    public boolean withdraw(BigDecimal amount) {
        if (isFrozen() || amount == null || amount.signum() <= 0
                || balance.subtract(amount).compareTo(MIN_BALANCE) < 0) {
            return false;
        }
        balance = balance.subtract(amount);
        addTransaction(new Transaction(TransactionType.DEBIT, amount, balance));
        return true;
    }

    @jakarta.persistence.Column(precision = 19, scale = 6)
    private BigDecimal accruedInterest = BigDecimal.ZERO;

    @Override
    public void calculateInterest() {
        java.time.LocalDate today = java.time.LocalDate.now();
        java.time.LocalDate last = getLastInterestDate() == null ? today : getLastInterestDate();
        long days = java.time.temporal.ChronoUnit.DAYS.between(last, today);
        if (accruedInterest == null) accruedInterest = BigDecimal.ZERO;
        if (days > 0 && balance.signum() > 0) {
            accruedInterest = accruedInterest.add(balance.multiply(INTEREST_RATE)
                    .multiply(BigDecimal.valueOf(days))
                    .divide(BigDecimal.valueOf(365), 6, RoundingMode.HALF_UP));
        }
        setLastInterestDate(today);
    }

    @Override
    public void postInterest() {
        if (accruedInterest == null) return;
        BigDecimal amount = accruedInterest.setScale(2, RoundingMode.HALF_UP);
        if (amount.signum() > 0) {
            creditInterest(amount);
            accruedInterest = BigDecimal.ZERO;
        }
    }
}
