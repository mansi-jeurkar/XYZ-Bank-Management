package com.xyzbank.bank;

import static org.junit.jupiter.api.Assertions.*;

import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import com.xyzbank.bank.model.*;

class AccountRulesTest {

    private BigDecimal rs(String value) {
        return new BigDecimal(value);
    }

    @Test
    void savingsKeepsMinimumBalance() {
        SavingsAccount a = new SavingsAccount("S1", "Test");
        a.deposit(rs("15000"));

        assertFalse(a.withdraw(rs("6000")));
        assertTrue(a.withdraw(rs("5000")));
        assertEquals(rs("10000"), a.getBalance());
    }

    @Test
    void currentAllowsOverdraftOnlyTillLimit() {
        CurrentAccount a = new CurrentAccount("C1", "Test", rs("5000"));

        assertTrue(a.withdraw(rs("5000")));
        assertFalse(a.withdraw(rs("1")));
    }

    @Test
    void frozenSalaryAccountBlocksWithdraw() {
        SalaryAccount a = new SalaryAccount("P1", "Test");
        a.deposit(rs("20000"));
        a.setFrozen(true);

        assertFalse(a.withdraw(rs("1000")));
    }

    @Test
    void negativeDepositIsRejected() {
        SavingsAccount a = new SavingsAccount("S2", "Test");

        assertThrows(IllegalArgumentException.class, () -> a.deposit(rs("-100")));
    }
}
