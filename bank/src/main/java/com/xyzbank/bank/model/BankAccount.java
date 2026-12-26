package com.xyzbank.bank.model;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import jakarta.persistence.*;

@Entity
@Table(name = "accounts")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "account_type")
public abstract class BankAccount {

    @Id
    private String accountNumber;

    private String holderName;
    protected BigDecimal balance = BigDecimal.ZERO;
    private boolean frozen;
    private LocalDate lastTxDate = LocalDate.now();

    @Version
    private Long version;

    @OneToMany(cascade = CascadeType.ALL)
    @JoinColumn(name = "account_number")
    private List<Transaction> transactions = new ArrayList<>();

    protected BankAccount() {
    }

    protected BankAccount(String accountNumber, String holderName) {
        this.accountNumber = accountNumber;
        this.holderName = holderName;
    }

    public void deposit(BigDecimal amount) {
        if (amount == null || amount.signum() <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        balance = balance.add(amount);
        addTransaction(new Transaction(TransactionType.CREDIT, amount, balance));
    }

    public abstract boolean withdraw(BigDecimal amount);

    public abstract void calculateInterest();

    public void addTransaction(Transaction tx) {
        transactions.add(tx);
        lastTxDate = LocalDate.now();
    }

    public String getAccountNumber() { return accountNumber; }
    public String getHolderName() { return holderName; }
    public BigDecimal getBalance() { return balance; }
    public boolean isFrozen() { return frozen; }
    public void setFrozen(boolean frozen) { this.frozen = frozen; }
    public LocalDate getLastTxDate() { return lastTxDate; }
    public List<Transaction> getTransactions() { return transactions; }
    
    protected void creditInterest(BigDecimal interest) {
        if (interest.signum() > 0) {
            LocalDate previous = lastTxDate;
            deposit(interest);
            lastTxDate = previous;
        }
    }
    private LocalDate lastInterestDate = LocalDate.now();

    public LocalDate getLastInterestDate() { return lastInterestDate; }
    protected void setLastInterestDate(LocalDate date) { lastInterestDate = date; }

    public void postInterest() {
    }
    public void reactivate() {
        frozen = false;
        lastTxDate = LocalDate.now();
    }
}
