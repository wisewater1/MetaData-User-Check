require "kemal"
require "json"
require "log"
require "./models/metadata_point"
require "./models/value_result"
require "./services/value_calculator"
require "./services/metadata_analyzer"
require "./services/data_parser"

# CORS middleware
class CORSHandler
  include HTTP::Handler
  
  def call(context)
    context.response.headers["Access-Control-Allow-Origin"] = "*"
    context.response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    context.response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    
    if context.request.method == "OPTIONS"
      context.response.status_code = 200
      context.response.close
    else
      call_next(context)
    end
  end
end

add_handler CORSHandler.new

# Configure logging
Log.setup(:info)

# Health check endpoint
get "/health" do |env|
  {
    status: "ok",
    service: "metadata_api",
    version: "1.0.0",
    timestamp: Time.utc.to_s
  }.to_json
end

# Analyze metadata and provide insights
post "/api/v1/metadata/analyze" do |env|
  begin
    body = env.request.body.not_nil!.gets_to_end
    data = JSON.parse(body)
    
    metadata_points = Array(MetadataPoint).from_json(data["metadata"].to_json)
    
    analyzer = MetadataAnalyzer.new
    analysis = analyzer.analyze(metadata_points)
    
    env.response.content_type = "application/json"
    analysis.to_json
  rescue ex
    env.response.status_code = 400
    {
      error: "Invalid request",
      message: ex.message
    }.to_json
  end
end

# Calculate value of metadata
post "/api/v1/value/calculate" do |env|
  begin
    body = env.request.body.not_nil!.gets_to_end
    data = JSON.parse(body)
    
    metadata_points = Array(MetadataPoint).from_json(data["metadata"].to_json)
    
    calculator = ValueCalculator.new
    result = calculator.calculate(metadata_points)
    
    env.response.content_type = "application/json"
    result.to_json
  rescue ex
    env.response.status_code = 400
    {
      error: "Invalid request",
      message: ex.message
    }.to_json
  end
end

# Parse data export file (JSON)
post "/api/v1/parse/export" do |env|
  begin
    body = env.request.body.not_nil!.gets_to_end
    data = JSON.parse(body)
    
    export_data = data["export_data"].as_h
    source = data["source"]?.as_s || "unknown"
    
    parser = DataParser.new
    metadata_points = parser.parse_export(export_data, source)
    
    env.response.content_type = "application/json"
    {
      success: true,
      count: metadata_points.size,
      metadata: metadata_points
    }.to_json
  rescue ex
    env.response.status_code = 400
    {
      error: "Invalid export data",
      message: ex.message
    }.to_json
  end
end

# Get aggregated statistics (for multiple users, anonymized)
post "/api/v1/analytics/aggregate" do |env|
  begin
    body = env.request.body.not_nil!.gets_to_end
    data = JSON.parse(body)
    
    metadata_batches = Array(Array(MetadataPoint)).from_json(data["batches"].to_json)
    
    analyzer = MetadataAnalyzer.new
    aggregation = analyzer.aggregate(metadata_batches)
    
    env.response.content_type = "application/json"
    aggregation.to_json
  rescue ex
    env.response.status_code = 400
    {
      error: "Invalid request",
      message: ex.message
    }.to_json
  end
end

# Get market trends and value predictions
get "/api/v1/market/trends" do |env|
  calculator = ValueCalculator.new
  trends = calculator.get_market_trends
  
  env.response.content_type = "application/json"
  trends.to_json
end

# Error handling
error 404 do |env|
  {
    error: "Not found",
    path: env.request.path
  }.to_json
end

error 500 do |env|
  {
    error: "Internal server error",
    message: env.response.status_message
  }.to_json
end

# Start server
Kemal.config.port = ENV.fetch("PORT", "3001").to_i
Kemal.config.host_binding = ENV.fetch("HOST", "0.0.0.0")

puts "🚀 Metadata API Server starting on http://#{Kemal.config.host_binding}:#{Kemal.config.port}"
Kemal.run

