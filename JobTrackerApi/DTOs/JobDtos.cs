using System.ComponentModel.DataAnnotations;

namespace JobTrackerApi.DTOs;

public class CreateJobDto
{
    [Required, StringLength(120, MinimumLength = 1)]
    public string CompanyName {get; set;}=string.Empty;

    [Required, StringLength(120, MinimumLength = 1)]
    public string RoleTitle {get; set;}=string.Empty;

    [RegularExpression("^(Applied|Interviewing|Offered|Rejected)$", ErrorMessage = "Status must be Applied, Interviewing, Offered, or Rejected.")]
    public string Status {get; set;}="Applied";

    [Range(0, 1000000000)]
    public decimal? SalaryPackage {get; set;}
}

public class UpdateJobStatusDto
{
    [Required, RegularExpression("^(Applied|Interviewing|Offered|Rejected)$", ErrorMessage = "Status must be Applied, Interviewing, Offered, or Rejected.")]
    public string Status {get; set;}=string.Empty;
}
