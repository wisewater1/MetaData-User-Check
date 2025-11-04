require "../models/value_result"
require "../models/metadata_point"

class ValueCalculator
  DATA_VALUES = {
    "location" => {
      category: "Location",
      value: 2.50,
      buyers: ["Location-Based Ad Networks", "Retail Analytics", "Insurance Companies", "Real Estate Platforms"],
      use_cases: ["Targeted Advertising", "Risk Assessment", "Market Research", "Location Intelligence"],
      demand: "high"
    },
    "device_platform" => {
      category: "Device",
      value: 0.50,
      buyers: ["Ad Tech Companies", "Device Manufacturers", "Software Companies"],
      use_cases: ["Device Optimization", "Ad Targeting", "Market Research"],
      demand: "medium"
    },
    "device_userAgent" => {
      category: "Device",
      value: 0.75,
      buyers: ["Ad Networks", "Analytics Companies", "Security Firms"],
      use_cases: ["Browser Fingerprinting", "Fraud Detection", "Ad Targeting"],
      demand: "high"
    },
    "device_screenResolution" => {
      category: "Device",
      value: 0.30,
      buyers: ["Ad Networks", "UI/UX Companies", "Game Developers"],
      use_cases: ["Ad Optimization", "UI Testing", "Device Analytics"],
      demand: "low"
    },
    "device_timezone" => {
      category: "Device",
      value: 0.40,
      buyers: ["Scheduling Apps", "Time-Sensitive Services", "Global Companies"],
      use_cases: ["Time-Based Targeting", "Scheduling Optimization", "Market Analysis"],
      demand: "medium"
    },
    "page_view" => {
      category: "Behavior",
      value: 0.10,
      buyers: ["Content Platforms", "Analytics Services", "Publishers"],
      use_cases: ["Content Recommendations", "Traffic Analysis", "SEO Optimization"],
      demand: "low"
    },
    "referrer" => {
      category: "Behavior",
      value: 0.25,
      buyers: ["Marketing Agencies", "SEO Companies", "Content Platforms"],
      use_cases: ["Traffic Attribution", "Marketing ROI", "Content Strategy"],
      demand: "medium"
    },
    "connection" => {
      category: "Network",
      value: 0.60,
      buyers: ["CDN Providers", "Streaming Services", "Telecom Companies"],
      use_cases: ["Bandwidth Optimization", "Quality of Service", "Network Planning"],
      demand: "medium"
    },
    "behavior" => {
      category: "Behavior",
      value: 1.20,
      buyers: ["Behavioral Analytics", "E-commerce Platforms", "Personalization Engines"],
      use_cases: ["User Profiling", "Recommendation Systems", "Conversion Optimization"],
      demand: "high"
    }
  }
  
  def calculate(metadata : Array(MetadataPoint)) : TotalValue
    value_map = {} of String => DataValue
    buyer_counts = {} of String => Int32
    
    metadata.each do |point|
      key = point.type
      data_value = get_data_value(key, point.category)
      
      unless value_map.has_key?(key)
        value_map[key] = DataValue.new(
          category: data_value[:category],
          data_type: point.type,
          estimated_value: data_value[:value],
          buyers: data_value[:buyers],
          use_cases: data_value[:use_cases],
          demand_level: data_value[:demand]
        )
      end
      
      # Count buyers
      data_value[:buyers].each do |buyer|
        buyer_counts[buyer] = (buyer_counts[buyer]? || 0) + 1
      end
    end
    
    breakdown = value_map.values.sort_by { |v| -v.estimated_value }
    monthly_value = breakdown.sum(&.estimated_value)
    
    # Get top buyers
    top_buyers = buyer_counts.to_a.sort_by { |(_, count)| -count }.first(10).map(&.first)
    
    TotalValue.new(
      monthly_value: monthly_value,
      yearly_value: monthly_value * 12.0,
      breakdown: breakdown,
      top_buyers: top_buyers
    )
  end
  
  def get_market_trends : Hash(String, JSON::Any)
    # Simulated market trends - in production, this would fetch from real data sources
    {
      "location_demand" => JSON::Any.new("increasing"),
      "behavioral_data_value" => JSON::Any.new("+15%"),
      "device_fingerprinting" => JSON::Any.new("high_demand"),
      "market_sentiment" => JSON::Any.new("bullish"),
      "estimated_multiplier" => JSON::Any.new(1.15)
    }
  end
  
  private def get_data_value(key : String, category : String) : NamedTuple(
    category: String,
    value: Float64,
    buyers: Array(String),
    use_cases: Array(String),
    demand: String
  )
    if DATA_VALUES.has_key?(key)
      data = DATA_VALUES[key]
      {
        category: data[:category],
        value: data[:value],
        buyers: data[:buyers],
        use_cases: data[:use_cases],
        demand: data[:demand]
      }
    else
      # Default fallback
      {
        category: category.capitalize,
        value: 0.10,
        buyers: ["General Data Brokers"],
        use_cases: ["General Analytics"],
        demand: "low"
      }
    end
  end
end

