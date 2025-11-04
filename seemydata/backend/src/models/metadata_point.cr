require "json"

class MetadataPoint
  include JSON::Serializable
  
  property type : String
  property value : JSON::Any
  property timestamp : Int64
  property category : String
  
  def initialize(@type : String, @value : JSON::Any, @timestamp : Int64, @category : String)
  end
  
  def self.from_hash(hash : Hash)
    MetadataPoint.new(
      hash["type"]?.as_s || "",
      hash["value"]? || JSON::Any.new(nil),
      hash["timestamp"]?.as_i64 || Time.utc.to_unix_ms,
      hash["category"]?.as_s || "other"
    )
  end
  
  def to_json(json : JSON::Builder)
    json.object do
      json.field "type", @type
      json.field "value", @value
      json.field "timestamp", @timestamp
      json.field "category", @category
    end
  end
  
  def self.from_json(value : JSON::PullParser)
    obj = value.read_object
    MetadataPoint.new(
      obj["type"]?.as_s || "",
      obj["value"]? || JSON::Any.new(nil),
      obj["timestamp"]?.as_i64 || Time.utc.to_unix_ms,
      obj["category"]?.as_s || "other"
    )
  end
end

