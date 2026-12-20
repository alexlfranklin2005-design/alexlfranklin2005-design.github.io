namespace IvyApp.Models
{
    public class HorseSaleItem
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string SaleType { get; set; } = string.Empty;
        public string Price { get; set; } = string.Empty;
        public string Brief { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public List<string> PerformancesOfNote { get; set; } = new();
        public string GalleryLink { get; set; } = string.Empty;
        public string YoutubeLink { get; set; } = string.Empty;
    }
}