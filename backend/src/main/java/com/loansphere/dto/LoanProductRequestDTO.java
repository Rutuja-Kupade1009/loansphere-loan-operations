
package com.loansphere.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class LoanProductRequestDTO {

    @NotBlank(message = "Product name is required")
    @Size(max = 100)
    private String productName;

    @NotBlank(message = "Product code is required")
    @Size(max = 20)
    private String productCode;

    @Size(max = 500)
    private String description;

    @NotNull(message = "Minimum loan amount is required")
    @DecimalMin(value = "0.01")
    private BigDecimal minLoanAmount;

    @NotNull(message = "Maximum loan amount is required")
    @DecimalMin(value = "0.01")
    private BigDecimal maxLoanAmount;

    @NotNull(message = "Interest rate is required")
    @DecimalMin(value = "0.00")
    @DecimalMax(value = "100.00")
    private BigDecimal interestRate;

    @NotNull(message = "Minimum tenure is required")
    @Min(1)
    private Integer minTenure;

    @NotNull(message = "Maximum tenure is required")
    @Min(1)
    private Integer maxTenure;

    @NotNull(message = "Processing fee is required")
    @DecimalMin(value = "0.00")
    private BigDecimal processingFee;

    public LoanProductRequestDTO() {
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getProductCode() {
        return productCode;
    }

    public void setProductCode(String productCode) {
        this.productCode = productCode;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getMinLoanAmount() {
        return minLoanAmount;
    }

    public void setMinLoanAmount(BigDecimal minLoanAmount) {
        this.minLoanAmount = minLoanAmount;
    }

    public BigDecimal getMaxLoanAmount() {
        return maxLoanAmount;
    }

    public void setMaxLoanAmount(BigDecimal maxLoanAmount) {
        this.maxLoanAmount = maxLoanAmount;
    }

    public BigDecimal getInterestRate() {
        return interestRate;
    }

    public void setInterestRate(BigDecimal interestRate) {
        this.interestRate = interestRate;
    }

    public Integer getMinTenure() {
        return minTenure;
    }

    public void setMinTenure(Integer minTenure) {
        this.minTenure = minTenure;
    }

    public Integer getMaxTenure() {
        return maxTenure;
    }

    public void setMaxTenure(Integer maxTenure) {
        this.maxTenure = maxTenure;
    }

    public BigDecimal getProcessingFee() {
        return processingFee;
    }

    public void setProcessingFee(BigDecimal processingFee) {
        this.processingFee = processingFee;
    }

    // Generate getters and setters
}
