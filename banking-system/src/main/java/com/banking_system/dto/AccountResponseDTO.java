package com.banking_system.dto;

import java.math.BigDecimal;

public record AccountResponseDTO(
        Long id,
        String accountHolder,
        String accountNumber,
        BigDecimal balance
) {
}