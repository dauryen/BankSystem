
package com.banking_system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AccountRequestDTO(

        @NotBlank(message = "Account holder is required")
        @Size(min = 2, max = 50,
                message = "Name must be between 2 and 50 characters")
        String accountHolder

) {
}
