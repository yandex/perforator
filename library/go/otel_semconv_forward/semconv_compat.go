// Compatibility shims for symbols removed from upstream semconv in v1.39.0.
// Kept local so that bumping the forward package does not force codemods in users.
// See: go.opentelemetry.io/otel/semconv/v1.39.0/MIGRATION.md.

package semconv

import (
	"go.opentelemetry.io/otel/attribute"
	previoussemconv "go.opentelemetry.io/otel/semconv/v1.41.0"
)

const (
	PeerServiceKey       = attribute.Key("peer.service")
	RPCServiceKey        = attribute.Key("rpc.service")
	RPCSystemKey         = attribute.Key("rpc.system")
	RPCGRPCStatusCodeKey = attribute.Key("rpc.grpc.status_code")
)

var RPCSystemGRPC = RPCSystemKey.String("grpc")

func PeerService(val string) attribute.KeyValue { return PeerServiceKey.String(val) }
func RPCService(val string) attribute.KeyValue  { return RPCServiceKey.String(val) }

// Compatibility shims for symbols removed from upstream semconv in v1.40.0.
const (
	ErrorMessageKey               = attribute.Key("error.message")
	RPCMessageCompressedSizeKey   = attribute.Key("rpc.message.compressed_size")
	RPCMessageIDKey               = attribute.Key("rpc.message.id")
	RPCMessageTypeKey             = attribute.Key("rpc.message.type")
	RPCMessageUncompressedSizeKey = attribute.Key("rpc.message.uncompressed_size")
)

var (
	RPCMessageTypeSent     = RPCMessageTypeKey.String("SENT")
	RPCMessageTypeReceived = RPCMessageTypeKey.String("RECEIVED")
)

func ErrorMessage(val string) attribute.KeyValue { return ErrorMessageKey.String(val) }

func RPCMessageCompressedSize(val int) attribute.KeyValue {
	return RPCMessageCompressedSizeKey.Int(val)
}

func RPCMessageID(val int) attribute.KeyValue { return RPCMessageIDKey.Int(val) }

func RPCMessageUncompressedSize(val int) attribute.KeyValue {
	return RPCMessageUncompressedSizeKey.Int(val)
}

// Compatibility shims for symbols removed from upstream semconv in v1.41.0.
func DeploymentEnvironmentName(val string) attribute.KeyValue {
	return DeploymentEnvironmentNameKey.String(val)
}

const (
	GenAIAgentDescriptionKey              = previoussemconv.GenAIAgentDescriptionKey
	GenAIAgentIDKey                       = previoussemconv.GenAIAgentIDKey
	GenAIAgentNameKey                     = previoussemconv.GenAIAgentNameKey
	GenAIAgentVersionKey                  = previoussemconv.GenAIAgentVersionKey
	GenAIConversationIDKey                = previoussemconv.GenAIConversationIDKey
	GenAIDataSourceIDKey                  = previoussemconv.GenAIDataSourceIDKey
	GenAIEmbeddingsDimensionCountKey      = previoussemconv.GenAIEmbeddingsDimensionCountKey
	GenAIEvaluationExplanationKey         = previoussemconv.GenAIEvaluationExplanationKey
	GenAIEvaluationNameKey                = previoussemconv.GenAIEvaluationNameKey
	GenAIEvaluationScoreLabelKey          = previoussemconv.GenAIEvaluationScoreLabelKey
	GenAIEvaluationScoreValueKey          = previoussemconv.GenAIEvaluationScoreValueKey
	GenAIInputMessagesKey                 = previoussemconv.GenAIInputMessagesKey
	GenAIOperationNameKey                 = previoussemconv.GenAIOperationNameKey
	GenAIOutputMessagesKey                = previoussemconv.GenAIOutputMessagesKey
	GenAIOutputTypeKey                    = previoussemconv.GenAIOutputTypeKey
	GenAIPromptNameKey                    = previoussemconv.GenAIPromptNameKey
	GenAIProviderNameKey                  = previoussemconv.GenAIProviderNameKey
	GenAIRequestChoiceCountKey            = previoussemconv.GenAIRequestChoiceCountKey
	GenAIRequestEncodingFormatsKey        = previoussemconv.GenAIRequestEncodingFormatsKey
	GenAIRequestFrequencyPenaltyKey       = previoussemconv.GenAIRequestFrequencyPenaltyKey
	GenAIRequestMaxTokensKey              = previoussemconv.GenAIRequestMaxTokensKey
	GenAIRequestModelKey                  = previoussemconv.GenAIRequestModelKey
	GenAIRequestPresencePenaltyKey        = previoussemconv.GenAIRequestPresencePenaltyKey
	GenAIRequestSeedKey                   = previoussemconv.GenAIRequestSeedKey
	GenAIRequestStopSequencesKey          = previoussemconv.GenAIRequestStopSequencesKey
	GenAIRequestStreamKey                 = previoussemconv.GenAIRequestStreamKey
	GenAIRequestTemperatureKey            = previoussemconv.GenAIRequestTemperatureKey
	GenAIRequestTopKKey                   = previoussemconv.GenAIRequestTopKKey
	GenAIRequestTopPKey                   = previoussemconv.GenAIRequestTopPKey
	GenAIResponseFinishReasonsKey         = previoussemconv.GenAIResponseFinishReasonsKey
	GenAIResponseIDKey                    = previoussemconv.GenAIResponseIDKey
	GenAIResponseModelKey                 = previoussemconv.GenAIResponseModelKey
	GenAIResponseTimeToFirstChunkKey      = previoussemconv.GenAIResponseTimeToFirstChunkKey
	GenAIRetrievalDocumentsKey            = previoussemconv.GenAIRetrievalDocumentsKey
	GenAIRetrievalQueryTextKey            = previoussemconv.GenAIRetrievalQueryTextKey
	GenAISystemInstructionsKey            = previoussemconv.GenAISystemInstructionsKey
	GenAITokenTypeKey                     = previoussemconv.GenAITokenTypeKey
	GenAIToolCallArgumentsKey             = previoussemconv.GenAIToolCallArgumentsKey
	GenAIToolCallIDKey                    = previoussemconv.GenAIToolCallIDKey
	GenAIToolCallResultKey                = previoussemconv.GenAIToolCallResultKey
	GenAIToolDefinitionsKey               = previoussemconv.GenAIToolDefinitionsKey
	GenAIToolDescriptionKey               = previoussemconv.GenAIToolDescriptionKey
	GenAIToolNameKey                      = previoussemconv.GenAIToolNameKey
	GenAIToolTypeKey                      = previoussemconv.GenAIToolTypeKey
	GenAIUsageCacheCreationInputTokensKey = previoussemconv.GenAIUsageCacheCreationInputTokensKey
	GenAIUsageCacheReadInputTokensKey     = previoussemconv.GenAIUsageCacheReadInputTokensKey
	GenAIUsageInputTokensKey              = previoussemconv.GenAIUsageInputTokensKey
	GenAIUsageOutputTokensKey             = previoussemconv.GenAIUsageOutputTokensKey
	GenAIUsageReasoningOutputTokensKey    = previoussemconv.GenAIUsageReasoningOutputTokensKey
	GenAIWorkflowNameKey                  = previoussemconv.GenAIWorkflowNameKey
	McpMethodNameKey                      = previoussemconv.McpMethodNameKey
	McpProtocolVersionKey                 = previoussemconv.McpProtocolVersionKey
	McpResourceURIKey                     = previoussemconv.McpResourceURIKey
	McpSessionIDKey                       = previoussemconv.McpSessionIDKey
	OpenAIAPITypeKey                      = previoussemconv.OpenAIAPITypeKey
	OpenAIRequestServiceTierKey           = previoussemconv.OpenAIRequestServiceTierKey
	OpenAIResponseServiceTierKey          = previoussemconv.OpenAIResponseServiceTierKey
	OpenAIResponseSystemFingerprintKey    = previoussemconv.OpenAIResponseSystemFingerprintKey
)

var (
	CPUModeKernel                                  = previoussemconv.CPUModeKernel
	GenAIOperationNameChat                         = previoussemconv.GenAIOperationNameChat
	GenAIOperationNameCreateAgent                  = previoussemconv.GenAIOperationNameCreateAgent
	GenAIOperationNameEmbeddings                   = previoussemconv.GenAIOperationNameEmbeddings
	GenAIOperationNameExecuteTool                  = previoussemconv.GenAIOperationNameExecuteTool
	GenAIOperationNameGenerateContent              = previoussemconv.GenAIOperationNameGenerateContent
	GenAIOperationNameInvokeAgent                  = previoussemconv.GenAIOperationNameInvokeAgent
	GenAIOperationNameInvokeWorkflow               = previoussemconv.GenAIOperationNameInvokeWorkflow
	GenAIOperationNameRetrieval                    = previoussemconv.GenAIOperationNameRetrieval
	GenAIOperationNameTextCompletion               = previoussemconv.GenAIOperationNameTextCompletion
	GenAIOutputTypeImage                           = previoussemconv.GenAIOutputTypeImage
	GenAIOutputTypeJSON                            = previoussemconv.GenAIOutputTypeJSON
	GenAIOutputTypeSpeech                          = previoussemconv.GenAIOutputTypeSpeech
	GenAIOutputTypeText                            = previoussemconv.GenAIOutputTypeText
	GenAIProviderNameAWSBedrock                    = previoussemconv.GenAIProviderNameAWSBedrock
	GenAIProviderNameAnthropic                     = previoussemconv.GenAIProviderNameAnthropic
	GenAIProviderNameAzureAIInference              = previoussemconv.GenAIProviderNameAzureAIInference
	GenAIProviderNameAzureAIOpenAI                 = previoussemconv.GenAIProviderNameAzureAIOpenAI
	GenAIProviderNameCohere                        = previoussemconv.GenAIProviderNameCohere
	GenAIProviderNameDeepseek                      = previoussemconv.GenAIProviderNameDeepseek
	GenAIProviderNameGCPGemini                     = previoussemconv.GenAIProviderNameGCPGemini
	GenAIProviderNameGCPGenAI                      = previoussemconv.GenAIProviderNameGCPGenAI
	GenAIProviderNameGCPVertexAI                   = previoussemconv.GenAIProviderNameGCPVertexAI
	GenAIProviderNameGroq                          = previoussemconv.GenAIProviderNameGroq
	GenAIProviderNameIBMWatsonxAI                  = previoussemconv.GenAIProviderNameIBMWatsonxAI
	GenAIProviderNameMistralAI                     = previoussemconv.GenAIProviderNameMistralAI
	GenAIProviderNameOpenAI                        = previoussemconv.GenAIProviderNameOpenAI
	GenAIProviderNamePerplexity                    = previoussemconv.GenAIProviderNamePerplexity
	GenAIProviderNameXAI                           = previoussemconv.GenAIProviderNameXAI
	GenAITokenTypeInput                            = previoussemconv.GenAITokenTypeInput
	GenAITokenTypeOutput                           = previoussemconv.GenAITokenTypeOutput
	McpMethodNameCompletionComplete                = previoussemconv.McpMethodNameCompletionComplete
	McpMethodNameElicitationCreate                 = previoussemconv.McpMethodNameElicitationCreate
	McpMethodNameInitialize                        = previoussemconv.McpMethodNameInitialize
	McpMethodNameLoggingSetLevel                   = previoussemconv.McpMethodNameLoggingSetLevel
	McpMethodNameNotificationsCancelled            = previoussemconv.McpMethodNameNotificationsCancelled
	McpMethodNameNotificationsInitialized          = previoussemconv.McpMethodNameNotificationsInitialized
	McpMethodNameNotificationsMessage              = previoussemconv.McpMethodNameNotificationsMessage
	McpMethodNameNotificationsProgress             = previoussemconv.McpMethodNameNotificationsProgress
	McpMethodNameNotificationsPromptsListChanged   = previoussemconv.McpMethodNameNotificationsPromptsListChanged
	McpMethodNameNotificationsResourcesListChanged = previoussemconv.McpMethodNameNotificationsResourcesListChanged
	McpMethodNameNotificationsResourcesUpdated     = previoussemconv.McpMethodNameNotificationsResourcesUpdated
	McpMethodNameNotificationsRootsListChanged     = previoussemconv.McpMethodNameNotificationsRootsListChanged
	McpMethodNameNotificationsToolsListChanged     = previoussemconv.McpMethodNameNotificationsToolsListChanged
	McpMethodNamePing                              = previoussemconv.McpMethodNamePing
	McpMethodNamePromptsGet                        = previoussemconv.McpMethodNamePromptsGet
	McpMethodNamePromptsList                       = previoussemconv.McpMethodNamePromptsList
	McpMethodNameResourcesList                     = previoussemconv.McpMethodNameResourcesList
	McpMethodNameResourcesRead                     = previoussemconv.McpMethodNameResourcesRead
	McpMethodNameResourcesSubscribe                = previoussemconv.McpMethodNameResourcesSubscribe
	McpMethodNameResourcesTemplatesList            = previoussemconv.McpMethodNameResourcesTemplatesList
	McpMethodNameResourcesUnsubscribe              = previoussemconv.McpMethodNameResourcesUnsubscribe
	McpMethodNameRootsList                         = previoussemconv.McpMethodNameRootsList
	McpMethodNameSamplingCreateMessage             = previoussemconv.McpMethodNameSamplingCreateMessage
	McpMethodNameToolsCall                         = previoussemconv.McpMethodNameToolsCall
	McpMethodNameToolsList                         = previoussemconv.McpMethodNameToolsList
	OpenAIAPITypeChatCompletions                   = previoussemconv.OpenAIAPITypeChatCompletions
	OpenAIAPITypeResponses                         = previoussemconv.OpenAIAPITypeResponses
	OpenAIRequestServiceTierAuto                   = previoussemconv.OpenAIRequestServiceTierAuto
	OpenAIRequestServiceTierDefault                = previoussemconv.OpenAIRequestServiceTierDefault
	GenAIAgentDescription                          = previoussemconv.GenAIAgentDescription
	GenAIAgentID                                   = previoussemconv.GenAIAgentID
	GenAIAgentName                                 = previoussemconv.GenAIAgentName
	GenAIAgentVersion                              = previoussemconv.GenAIAgentVersion
	GenAIConversationID                            = previoussemconv.GenAIConversationID
	GenAIDataSourceID                              = previoussemconv.GenAIDataSourceID
	GenAIEmbeddingsDimensionCount                  = previoussemconv.GenAIEmbeddingsDimensionCount
	GenAIEvaluationExplanation                     = previoussemconv.GenAIEvaluationExplanation
	GenAIEvaluationName                            = previoussemconv.GenAIEvaluationName
	GenAIEvaluationScoreLabel                      = previoussemconv.GenAIEvaluationScoreLabel
	GenAIEvaluationScoreValue                      = previoussemconv.GenAIEvaluationScoreValue
	GenAIPromptName                                = previoussemconv.GenAIPromptName
	GenAIRequestChoiceCount                        = previoussemconv.GenAIRequestChoiceCount
	GenAIRequestEncodingFormats                    = previoussemconv.GenAIRequestEncodingFormats
	GenAIRequestFrequencyPenalty                   = previoussemconv.GenAIRequestFrequencyPenalty
	GenAIRequestMaxTokens                          = previoussemconv.GenAIRequestMaxTokens
	GenAIRequestModel                              = previoussemconv.GenAIRequestModel
	GenAIRequestPresencePenalty                    = previoussemconv.GenAIRequestPresencePenalty
	GenAIRequestSeed                               = previoussemconv.GenAIRequestSeed
	GenAIRequestStopSequences                      = previoussemconv.GenAIRequestStopSequences
	GenAIRequestStream                             = previoussemconv.GenAIRequestStream
	GenAIRequestTemperature                        = previoussemconv.GenAIRequestTemperature
	GenAIRequestTopK                               = previoussemconv.GenAIRequestTopK
	GenAIRequestTopP                               = previoussemconv.GenAIRequestTopP
	GenAIResponseFinishReasons                     = previoussemconv.GenAIResponseFinishReasons
	GenAIResponseID                                = previoussemconv.GenAIResponseID
	GenAIResponseModel                             = previoussemconv.GenAIResponseModel
	GenAIResponseTimeToFirstChunk                  = previoussemconv.GenAIResponseTimeToFirstChunk
	GenAIRetrievalQueryText                        = previoussemconv.GenAIRetrievalQueryText
	GenAIToolCallID                                = previoussemconv.GenAIToolCallID
	GenAIToolDescription                           = previoussemconv.GenAIToolDescription
	GenAIToolName                                  = previoussemconv.GenAIToolName
	GenAIToolType                                  = previoussemconv.GenAIToolType
	GenAIUsageCacheCreationInputTokens             = previoussemconv.GenAIUsageCacheCreationInputTokens
	GenAIUsageCacheReadInputTokens                 = previoussemconv.GenAIUsageCacheReadInputTokens
	GenAIUsageInputTokens                          = previoussemconv.GenAIUsageInputTokens
	GenAIUsageOutputTokens                         = previoussemconv.GenAIUsageOutputTokens
	GenAIUsageReasoningOutputTokens                = previoussemconv.GenAIUsageReasoningOutputTokens
	GenAIWorkflowName                              = previoussemconv.GenAIWorkflowName
	McpProtocolVersion                             = previoussemconv.McpProtocolVersion
	McpResourceURI                                 = previoussemconv.McpResourceURI
	McpSessionID                                   = previoussemconv.McpSessionID
	OpenAIResponseServiceTier                      = previoussemconv.OpenAIResponseServiceTier
	OpenAIResponseSystemFingerprint                = previoussemconv.OpenAIResponseSystemFingerprint
)
