package com.xyzbank.bank.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.xyzbank.bank.model.BankAccount;

public interface AccountRepository extends JpaRepository<BankAccount, String> {
}
