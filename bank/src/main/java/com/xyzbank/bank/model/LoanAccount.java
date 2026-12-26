package com.xyzbank.bank.model;

import java.math.BigDecimal;
import java.math.RoundingMode;
import jakarta.persistence.Entity;

@Entity
public class LoanAccount extends BankAccount {

    private BigDecimal interestRate;
    private BigDecimal loanAmount;

    protected LoanAccount() {
    }

    public LoanAccount(String accountNumber, String holderName,
                       BigDecimal loanAmount, BigDecimal interestRate) {
        super(accountNumber, holderName);
        this.loanAmount = loanAmount;
        this.interestRate = interestRate;
        this.balance = loanAmount.negate();
    }

    @Override
    public boolean withdraw(BigDecimal amount) {
        return false; // loan account se withdraw nahi hota
    }

    @Override
    public void calculateInterest() {
        java.time.LocalDate last = getLastInterestDate();
        boolean done = last != null && java.time.YearMonth.from(last)
                .equals(java.time.YearMonth.now());
        if (!done && balance.signum() < 0) {
            BigDecimal interest = balance.abs().multiply(interestRate)
                    .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
            balance = balance.subtract(interest);
            addTransaction(new Transaction(TransactionType.DEBIT, interest, balance));
            setLastInterestDate(java.time.LocalDate.now());
        }
    }

    public BigDecimal getInterestRate() { return interestRate; }
    public BigDecimal getLoanAmount() { return loanAmount; }
}
