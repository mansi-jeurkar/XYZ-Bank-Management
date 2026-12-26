package com.xyzbank.bank.service;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class InterestScheduler {

    private final BankService service;

    public InterestScheduler(BankService service) {
        this.service = service;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Scheduled(cron = "0 5 0 * * *")
    public void daily() {
        service.calculateAllInterest();
    }

    @Scheduled(cron = "${bank.interest.post.cron:0 10 0 1 1,4,7,10 *}")
    public void quarterly() {
        service.postAllInterest();
    }
}
