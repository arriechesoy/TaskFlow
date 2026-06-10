using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace TaskCalendarApi.Models;

public class TaskItem
{
    [Key]
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    public string? Description { get; set; }
    
    [Required]
    public DateTime Date { get; set; }
    
    public TimeSpan? Time { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string Relevance { get; set; } = "medium";
    
    [MaxLength(20)]
    public string Status { get; set; } = "pending";
    
    public DateTime CreatedAt { get; set; } = DateTime.Now;
    
    public DateTime? CompletedAt { get; set; }
}

[JsonConverter(typeof(JsonStringEnumConverter))]
public enum RelevanceLevel
{
    low,
    medium,
    high,
    urgent
}
