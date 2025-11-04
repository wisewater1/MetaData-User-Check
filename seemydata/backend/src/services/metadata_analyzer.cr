require "../models/metadata_point"
require "../models/value_result"

class MetadataAnalyzer
  def analyze(metadata : Array(MetadataPoint)) : AnalysisResult
    return AnalysisResult.new(0, {} of String => Int32, [] of String, [] of String, [] of String, {} of String => Int64) if metadata.empty?
    
    # Count by category
    categories = {} of String => Int32
    metadata.each do |point|
      categories[point.category] = (categories[point.category]? || 0) + 1
    end
    
    # Detect patterns
    patterns = detect_patterns(metadata)
    
    # Generate insights
    insights = generate_insights(metadata, categories)
    
    # Detect anomalies
    anomalies = detect_anomalies(metadata)
    
    # Time range
    timestamps = metadata.map(&.timestamp)
    time_range = {
      "start" => timestamps.min,
      "end" => timestamps.max,
      "duration_ms" => timestamps.max - timestamps.min
    }
    
    AnalysisResult.new(
      total_points: metadata.size,
      categories: categories,
      patterns: patterns,
      insights: insights,
      anomalies: anomalies,
      time_range: time_range
    )
  end
  
  def aggregate(metadata_batches : Array(Array(MetadataPoint))) : AggregationResult
    return AggregationResult.new(0, 0.0, [] of Hash(String, JSON::Any), [] of String) if metadata_batches.empty?
    
    # Calculate average value across all users
    calculator = ValueCalculator.new
    total_value = 0.0
    
    metadata_batches.each do |batch|
      unless batch.empty?
        result = calculator.calculate(batch)
        total_value += result.monthly_value
      end
    end
    
    average_value = total_value / metadata_batches.size
    
    # Aggregate categories
    category_counts = {} of String => Int32
    metadata_batches.each do |batch|
      batch.each do |point|
        category_counts[point.category] = (category_counts[point.category]? || 0) + 1
      end
    end
    
    top_categories = category_counts.to_a
      .sort_by { |(_, count)| -count }
      .first(5)
      .map { |(cat, count)|
        {
          "category" => JSON::Any.new(cat),
          "count" => JSON::Any.new(count),
          "percentage" => JSON::Any.new((count.to_f / category_counts.values.sum * 100).round(2))
        }
      }
    
    # Common patterns across users
    all_patterns = [] of String
    metadata_batches.each do |batch|
      all_patterns.concat(detect_patterns(batch))
    end
    
    common_patterns = all_patterns
      .group_by(&.itself)
      .map { |(pattern, occurrences)| {pattern, occurrences.size} }
      .sort_by { |(_, count)| -count }
      .first(5)
      .map(&.first)
    
    AggregationResult.new(
      total_users: metadata_batches.size,
      average_value: average_value,
      top_categories: top_categories,
      common_patterns: common_patterns
    )
  end
  
  private def detect_patterns(metadata : Array(MetadataPoint)) : Array(String)
    patterns = [] of String
    
    # Check for location patterns
    location_points = metadata.select { |p| p.category == "location" }
    if location_points.size >= 3
      patterns << "Frequent location tracking detected"
    end
    
    # Check for behavioral patterns
    behavior_points = metadata.select { |p| p.category == "behavior" }
    if behavior_points.size >= 10
      patterns << "High behavioral data collection"
    end
    
    # Check for device fingerprinting
    device_points = metadata.select { |p| p.category == "device" }
    if device_points.size >= 5
      patterns << "Comprehensive device fingerprinting"
    end
    
    # Check time patterns
    if metadata.size > 0
      timestamps = metadata.map(&.timestamp)
      time_span = timestamps.max - timestamps.min
      if time_span > 3600000 # More than 1 hour
        patterns << "Long-term data collection session"
      end
    end
    
    patterns
  end
  
  private def generate_insights(metadata : Array(MetadataPoint), categories : Hash(String, Int32)) : Array(String)
    insights = [] of String
    
    total = metadata.size
    
    # Category distribution insights
    if categories.has_key?("location") && categories["location"] > total * 0.3
      insights << "Location data represents a significant portion of your metadata (#{(categories["location"].to_f / total * 100).round(1)}%)"
    end
    
    if categories.has_key?("behavior") && categories["behavior"] > total * 0.4
      insights << "Behavioral tracking is the dominant data type collected"
    end
    
    # Value insights
    calculator = ValueCalculator.new
    value_result = calculator.calculate(metadata)
    
    if value_result.monthly_value > 5.0
      insights << "Your data is highly valuable - estimated at $#{value_result.monthly_value.round(2)}/month"
    elsif value_result.monthly_value > 2.0
      insights << "Your data has moderate value to companies"
    end
    
    # Collection frequency
    if metadata.size > 100
      insights << "Extensive data collection detected (#{metadata.size} data points)"
    end
    
    insights
  end
  
  private def detect_anomalies(metadata : Array(MetadataPoint)) : Array(String)
    anomalies = [] of String
    
    # Check for rapid collection
    if metadata.size > 0
      timestamps = metadata.map(&.timestamp).sort
      rapid_changes = 0
      
      (1...timestamps.size).each do |i|
        if timestamps[i] - timestamps[i-1] < 100 # Less than 100ms between points
          rapid_changes += 1
        end
      end
      
      if rapid_changes > 10
        anomalies << "Unusually rapid data collection detected"
      end
    end
    
    # Check for suspicious patterns
    location_count = metadata.count { |p| p.category == "location" }
    if location_count > 50
      anomalies << "Excessive location tracking (#{location_count} location points)"
    end
    
    anomalies
  end
end

