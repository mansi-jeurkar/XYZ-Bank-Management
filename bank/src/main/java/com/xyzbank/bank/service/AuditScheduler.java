package com.xyzbank.bank.service;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class AuditScheduler {

    private final BankService service;

    public AuditScheduler(BankService service) {
        this.service = service;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "${bank.audit.cron:0 0 0 * * *}")
    public void audit() {
        service.auditInactiveAccounts();
        System.out.println("Inactive account audit completed");
    }
}
