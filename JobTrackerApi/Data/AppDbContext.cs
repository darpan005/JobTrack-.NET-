using Microsoft.EntityFrameworkCore;
using JobTrackerApi.Models;

namespace JobTrackerApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext>options) : base(options){}

    public DbSet<User> Users => Set<User>();
    public DbSet<JobApplication> JobApplications => Set<JobApplication>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Keep this app's tables separate from the older tracker tables in the shared Render database.
        if (Database.ProviderName?.Contains("Npgsql", StringComparison.Ordinal) == true)
        {
            modelBuilder.Entity<User>().ToTable("jobtrack_users");
            modelBuilder.Entity<JobApplication>().ToTable("jobtrack_applications");
            modelBuilder.Entity<User>().HasIndex(user => user.Email).IsUnique();
        }
    }
}
