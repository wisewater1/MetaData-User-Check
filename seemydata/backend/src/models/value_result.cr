require "json"

class DataValue
  include JSON::Serializable
  
  property category : String
  property data_type : String
  property estimated_value : Float64
  property buyers : Array(String)
  property use_cases : Array(String)
  property demand_level : String
  
  def initialize(@category : String, @data_type : String, @estimated_value : Float64, 
                 @buyers : Array(String), @use_cases : Array(String), @demand_level : String)
  end
end

class TotalValue
  include JSON::Serializable
  
  property monthly_value : Float64
  property yearly_value : Float64
  property breakdown : Array(DataValue)
  property top_buyers : Array(String)
  
  def initialize(@monthly_value : Float64, @yearly_value : Float64, 
                 @breakdown : Array(DataValue), @top_buyers : Array(String))
  end
end

class AnalysisResult
  include JSON::Serializable
  
  property total_points : Int32
  property categories : Hash(String, Int32)
  property patterns : Array(String)
  property insights : Array(String)
  property anomalies : Array(String)
  property time_range : Hash(String, Int64)
  
  def initialize(@total_points : Int32, @categories : Hash(String, Int32),
                 @patterns : Array(String), @insights : Array(String),
                 @anomalies : Array(String), @time_range : Hash(String, Int64))
  end
end

class AggregationResult
  include JSON::Serializable
  
  property total_users : Int32
  property average_value : Float64
  property top_categories : Array(Hash(String, JSON::Any))
  property common_patterns : Array(String)
  
  def initialize(@total_users : Int32, @average_value : Float64,
                 @top_categories : Array(Hash(String, JSON::Any)),
                 @common_patterns : Array(String))
  end
end

