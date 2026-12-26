package com.xyzbank.bank.controller;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import com.xyzbank.bank.dto.*;
import com.xyzbank.bank.model.*;
import com.xyzbank.bank.service.BankService;

@RestController
@RequestMapping("/api")
public class AccountController {

    private final BankService service;

    public AccountController(BankService service) {
        this.service = service;
    }

    @PostMapping("/accounts")
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse create(@Valid @RequestBody CreateAccountRequest r) {
        BankAccount account = switch (r.type().toUpperCase()) {
            case "SAVINGS" -> new SavingsAccount(r.accountNumber(), r.holderName());
            case "SALARY" -> new SalaryAccount(r.accountNumber(), r.holderName());
            case "CURRENT" -> {
                require(r.overdraftLimit() != null, "overdraftLimit required");
                yield new CurrentAccount(r.accountNumber(), r.holderName(), r.overdraftLimit());
            }
            case "LOAN" -> {
                require(r.loanAmount() != null && r.interestRate() != null,
                        "loanAmount and interestRate required");
                yield new LoanAccount(r.accountNumber(), r.holderName(),
                        r.loanAmount(), r.interestRate());
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid type");
        };
        return AccountResponse.from(service.createAccount(account));
    }

    @GetMapping("/accounts")
    public List<AccountResponse> all() {
        return service.getAllAccounts().stream().map(AccountResponse::from).toList();
    }

    @PostMapping("/accounts/{number}/deposit")
    public AccountResponse deposit(@PathVariable String number,
                                   @Valid @RequestBody AmountRequest r) {
        return AccountResponse.from(service.depositMoney(number, r.amount()));
    }

    @PostMapping("/accounts/{number}/withdraw")
    public AccountResponse withdraw(@PathVariable String number,
                                    @Valid @RequestBody AmountRequest r) {
        require(service.withdrawMoney(number, r.amount()), "Withdrawal not allowed");
        return AccountResponse.from(service.getAccount(number));
    }
    
    @GetMapping("/accounts/{number}/transactions")
    public List<Transaction> history(@PathVariable String number) {
        return service.getHistory(number);
    }

    @PostMapping("/audit")
    public void audit() {
        service.auditInactiveAccounts();
    }
    
    @PostMapping("/accounts/{number}/activate")
    public AccountResponse activate(@PathVariable String number) {
        return AccountResponse.from(service.activateAccount(number));
    }

    @GetMapping("/report/daily")
    public List<Transaction> report() {
        return service.generateDailyReport();
    }
    
    @GetMapping("/report")
    public List<ReportRow> reportBetween(
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso =
                    org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate from,
            @RequestParam @org.springframework.format.annotation.DateTimeFormat(iso =
                    org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate to) {
        return service.report(from, to);
    }

    private void require(boolean condition, String message) {
        if (!condition) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
        }
    }
    
    @PostMapping("/transfer")
    public void transfer(@Valid @RequestBody TransferRequest r) {
        service.transfer(r.from(), r.to(), r.amount());
    }
}
