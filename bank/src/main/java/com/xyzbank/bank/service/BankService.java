package com.xyzbank.bank.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.xyzbank.bank.dto.ReportRow;
import com.xyzbank.bank.exception.AccountNotFoundException;
import com.xyzbank.bank.model.*;
import com.xyzbank.bank.repository.AccountRepository;

@Service
@Transactional
public class BankService {

    private final AccountRepository repository;

    public BankService(AccountRepository repository) {
        this.repository = repository;
    }

    public BankAccount createAccount(BankAccount account) {
        if (repository.existsById(account.getAccountNumber())) {
            throw new IllegalArgumentException("Account already exists");
        }
        return repository.save(account);
    }

    public BankAccount getAccount(String accountNumber) {
        return repository.findById(accountNumber)
                .orElseThrow(() -> new AccountNotFoundException(accountNumber));
    }

    public List<BankAccount> getAllAccounts() {
        return repository.findAll();
    }

    public BankAccount depositMoney(String accountNumber, BigDecimal amount) {
        BankAccount account = getAccount(accountNumber);
        account.deposit(amount);
        return account;
    }

    public boolean withdrawMoney(String accountNumber, BigDecimal amount) {
        return getAccount(accountNumber).withdraw(amount);
    }

    public void auditInactiveAccounts() {
        repository.findAll().stream()
                .filter(a -> a instanceof SalaryAccount)
                .map(a -> (SalaryAccount) a)
                .forEach(SalaryAccount::checkInactivity);
    }

    public void calculateAllInterest() {
        repository.findAll().forEach(BankAccount::calculateInterest);
    }

    public List<Transaction> generateDailyReport() {
        LocalDate today = LocalDate.now();
        return repository.findAll().stream()
                .flatMap(a -> a.getTransactions().stream())
                .filter(t -> t.getDateTime().toLocalDate().equals(today))
                .toList();
    }
    public void postAllInterest() {
        repository.findAll().forEach(BankAccount::postInterest);
    }
    
    public BankAccount activateAccount(String accountNumber) {
        BankAccount account = getAccount(accountNumber);
        if (!account.isFrozen()) {
            throw new IllegalArgumentException("Account is already active");
        }
        account.reactivate();
        return account;
    }
    public List<Transaction> getHistory(String accountNumber) {
        return List.copyOf(getAccount(accountNumber).getTransactions());
    }
    
    public List<ReportRow> report(LocalDate from, LocalDate to) {
        return repository.findAll().stream()
                .flatMap(a -> a.getTransactions().stream()
                        .filter(t -> !t.getDateTime().toLocalDate().isBefore(from)
                                && !t.getDateTime().toLocalDate().isAfter(to))
                        .map(t -> new ReportRow(t.getTransactionId(), t.getDateTime(),
                                a.getAccountNumber(), a.getHolderName(), t.getType(),
                                t.getAmount(), t.getBalanceAfter())))
                .sorted(java.util.Comparator.comparing(ReportRow::dateTime).reversed())
                .toList();
    }
    
    public void transfer(String from, String to, BigDecimal amount) {
        if (from.equals(to)) {
            throw new IllegalArgumentException("Both accounts are the same");
        }
        BankAccount sender = getAccount(from);
        BankAccount receiver = getAccount(to);
        if (!sender.withdraw(amount)) {
            throw new IllegalArgumentException("Transfer not allowed from this account");
        }
        receiver.deposit(amount);
    }
}
