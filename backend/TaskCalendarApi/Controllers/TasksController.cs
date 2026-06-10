using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using TaskCalendarApi;
using TaskCalendarApi.Models;

namespace TaskCalendarApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TasksController : ControllerBase
{
    private readonly AppDbContext _context;
    
    public TasksController(AppDbContext context)
    {
        _context = context;
    }
    
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetAll()
    {
        var tasks = await _context.Tasks.ToListAsync();
        return Ok(tasks);
    }
    
    [HttpGet("{id}")]
    public async Task<ActionResult<TaskItem>> GetById(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return NotFound();
        return Ok(task);
    }
    
    [HttpGet("date/{date:datetime}")]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetByDate(DateTime date)
    {
        var startOfDay = date.Date;
        var endOfDay = startOfDay.AddDays(1);
        var tasks = await _context.Tasks
            .Where(t => t.Date >= startOfDay && t.Date < endOfDay)
            .ToListAsync();
        return Ok(tasks);
    }
    
    [HttpGet("range")]
    public async Task<ActionResult<IEnumerable<TaskItem>>> GetByRange([FromQuery] DateTime start, [FromQuery] DateTime end)
    {
        var tasks = await _context.Tasks
            .Where(t => t.Date >= start && t.Date < end)
            .ToListAsync();
        return Ok(tasks);
    }
    
    [HttpPost]
    public async Task<ActionResult<TaskItem>> Create(TaskItem task)
    {
        task.CreatedAt = DateTime.Now;
        _context.Tasks.Add(task);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
    }
    
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, TaskItem task)
    {
        if (id != task.Id) return BadRequest();
        
        var existing = await _context.Tasks.FindAsync(id);
        if (existing == null) return NotFound();
        
        existing.Title = task.Title;
        existing.Description = task.Description;
        existing.Date = task.Date;
        existing.Time = task.Time;
        existing.Relevance = task.Relevance;
        existing.Status = task.Status;
        if (task.Status == "completed" && existing.CompletedAt == null)
        {
            existing.CompletedAt = DateTime.Now;
        }
        
        await _context.SaveChangesAsync();
        return NoContent();
    }
    
    [HttpPatch("{id}/complete")]
    public async Task<IActionResult> CompleteTask(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return NotFound();
        
        task.Status = "completed";
        task.CompletedAt = DateTime.Now;
        await _context.SaveChangesAsync();
        
        return NoContent();
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var task = await _context.Tasks.FindAsync(id);
        if (task == null) return NotFound();
        
        _context.Tasks.Remove(task);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
