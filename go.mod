module github.com/yandex/perforator

go 1.27.3

require (
	4d63.com/gochecknoglobals v0.2.2-0.20230617165002-a9cb75083ef8
	buf.build/gen/go/bufbuild/protovalidate/protocolbuffers/go v1.36.6-20250612022732-297b8109523d.1
	buf.build/gen/go/northpolesec/protos/protocolbuffers/go v1.36.11-20260708205013-26d7b6481dee.1
	buf.build/go/protovalidate v0.13.0
	carvel.dev/ytt v0.52.2
	charm.land/bubbles/v2 v2.1.0
	charm.land/bubbletea/v2 v2.0.6
	charm.land/fang/v2 v2.0.1
	charm.land/glamour/v2 v2.0.0
	charm.land/lipgloss/v2 v2.0.3
	cloud.google.com/go v0.123.0
	cloud.google.com/go/accessapproval v1.8.8
	cloud.google.com/go/accesscontextmanager v1.9.7
	cloud.google.com/go/aiplatform v1.127.0
	cloud.google.com/go/analytics v0.30.1
	cloud.google.com/go/apigateway v1.7.7
	cloud.google.com/go/apigeeconnect v1.7.7
	cloud.google.com/go/apigeeregistry v0.10.0
	cloud.google.com/go/apikeys v0.6.0
	cloud.google.com/go/appengine v1.16.0
	cloud.google.com/go/area120 v0.10.0
	cloud.google.com/go/artifactregistry v1.20.0
	cloud.google.com/go/asset v1.22.1
	cloud.google.com/go/assuredworkloads v1.13.0
	cloud.google.com/go/auth v0.24.1-0.20261001053825-dbc26066f70a
	cloud.google.com/go/auth/oauth2adapt v0.3.0
	cloud.google.com/go/automl v1.15.0
	cloud.google.com/go/baremetalsolution v1.4.0
	cloud.google.com/go/batch v1.14.0
	cloud.google.com/go/beyondcorp v1.2.0
	cloud.google.com/go/bigquery v1.85.0
	cloud.google.com/go/bigtable v1.42.0
	cloud.google.com/go/billing v1.21.0
	cloud.google.com/go/binaryauthorization v1.10.0
	cloud.google.com/go/certificatemanager v1.9.6
	cloud.google.com/go/channel v1.21.0
	cloud.google.com/go/cloudbuild v1.25.0
	cloud.google.com/go/clouddms v1.8.8
	cloud.google.com/go/cloudtasks v1.20.0
	cloud.google.com/go/compute v1.54.0
	cloud.google.com/go/compute/metadata v0.10.0
	cloud.google.com/go/contactcenterinsights v1.17.4
	cloud.google.com/go/container v1.55.0
	cloud.google.com/go/containeranalysis v0.20.0
	cloud.google.com/go/datacatalog v1.32.0
	cloud.google.com/go/dataflow v0.17.0
	cloud.google.com/go/dataform v0.13.0
	cloud.google.com/go/datafusion v1.8.7
	cloud.google.com/go/datalabeling v0.9.7
	cloud.google.com/go/dataplex v1.28.0
	cloud.google.com/go/dataproc v1.12.0
	cloud.google.com/go/dataproc/v2 v2.26.0
	cloud.google.com/go/dataqna v0.9.8
	cloud.google.com/go/datastore v1.22.0
	cloud.google.com/go/datastream v1.15.1
	cloud.google.com/go/deploy v1.27.3
	cloud.google.com/go/dialogflow v1.76.0
	cloud.google.com/go/dlp v1.28.0
	cloud.google.com/go/documentai v1.50.0
	cloud.google.com/go/domains v0.17.0
	cloud.google.com/go/edgecontainer v1.4.4
	cloud.google.com/go/errorreporting v0.4.0
	cloud.google.com/go/essentialcontacts v1.7.7
	cloud.google.com/go/eventarc v1.18.0
	cloud.google.com/go/filestore v1.10.3
	cloud.google.com/go/firestore v1.21.0
	cloud.google.com/go/functions v1.19.7
	cloud.google.com/go/gaming v1.10.1
	cloud.google.com/go/gkebackup v1.8.1
	cloud.google.com/go/gkeconnect v0.12.5
	cloud.google.com/go/gkehub v0.16.0
	cloud.google.com/go/gkemulticloud v1.6.0
	cloud.google.com/go/grafeas v0.5.0
	cloud.google.com/go/gsuiteaddons v1.7.8
	cloud.google.com/go/iam v1.15.1
	cloud.google.com/go/iap v1.11.3
	cloud.google.com/go/ids v1.5.7
	cloud.google.com/go/iot v1.8.7
	cloud.google.com/go/kms v1.26.0
	cloud.google.com/go/language v1.19.0
	cloud.google.com/go/lifesciences v0.10.7
	cloud.google.com/go/logging v1.20.0
	cloud.google.com/go/longrunning v1.4.1
	cloud.google.com/go/managedidentities v1.7.7
	cloud.google.com/go/maps v1.29.0
	cloud.google.com/go/mediatranslation v0.9.7
	cloud.google.com/go/memcache v1.11.7
	cloud.google.com/go/metastore v1.14.8
	cloud.google.com/go/monitoring v1.30.0
	cloud.google.com/go/networkconnectivity v1.21.0
	cloud.google.com/go/networkmanagement v1.23.0
	cloud.google.com/go/networksecurity v0.11.0
	cloud.google.com/go/notebooks v1.12.7
	cloud.google.com/go/optimization v1.7.7
	cloud.google.com/go/orchestration v1.11.10
	cloud.google.com/go/orgpolicy v1.15.1
	cloud.google.com/go/osconfig v1.16.0
	cloud.google.com/go/oslogin v1.14.7
	cloud.google.com/go/phishingprotection v0.9.7
	cloud.google.com/go/policytroubleshooter v1.11.7
	cloud.google.com/go/privatecatalog v0.10.8
	cloud.google.com/go/pubsub v1.50.1
	cloud.google.com/go/pubsub/v2 v2.4.0
	cloud.google.com/go/pubsublite v1.8.2
	cloud.google.com/go/recaptchaenterprise v1.3.1
	cloud.google.com/go/recaptchaenterprise/v2 v2.21.0
	cloud.google.com/go/recommendationengine v0.9.7
	cloud.google.com/go/recommender v1.20.0
	cloud.google.com/go/redis v1.18.3
	cloud.google.com/go/resourcemanager v1.10.7
	cloud.google.com/go/resourcesettings v1.8.3
	cloud.google.com/go/retail v1.26.0
	cloud.google.com/go/run v1.15.0
	cloud.google.com/go/scheduler v1.11.8
	cloud.google.com/go/secretmanager v1.16.0
	cloud.google.com/go/security v1.19.2
	cloud.google.com/go/securitycenter v1.47.0
	cloud.google.com/go/servicecontrol v1.11.1
	cloud.google.com/go/servicedirectory v1.18.0
	cloud.google.com/go/servicemanagement v1.8.0
	cloud.google.com/go/serviceusage v1.6.0
	cloud.google.com/go/shell v1.8.7
	cloud.google.com/go/spanner v1.96.1
	cloud.google.com/go/speech v1.30.0
	cloud.google.com/go/storage v1.62.3
	cloud.google.com/go/storagetransfer v1.13.1
	cloud.google.com/go/talent v1.8.4
	cloud.google.com/go/texttospeech v1.16.0
	cloud.google.com/go/tpu v1.8.4
	cloud.google.com/go/trace v1.11.7
	cloud.google.com/go/translate v1.12.7
	cloud.google.com/go/video v1.34.0
	cloud.google.com/go/videointelligence v1.18.0
	cloud.google.com/go/vision v1.2.0
	cloud.google.com/go/vision/v2 v2.9.6
	cloud.google.com/go/vmmigration v1.10.0
	cloud.google.com/go/vmwareengine v1.3.6
	cloud.google.com/go/vpcaccess v1.8.7
	cloud.google.com/go/webrisk v1.11.2
	cloud.google.com/go/websecurityscanner v1.7.7
	cloud.google.com/go/workflows v1.14.3
	codeberg.org/go-pdf/fpdf v0.11.1
	connectrpc.com/connect v1.20.0
	connectrpc.com/vanguard v0.3.0
	contrib.go.opencensus.io/exporter/prometheus v0.4.2
	cuelang.org/go v0.13.2
	firebase.google.com/go v3.13.0+incompatible
	fyne.io/systray v1.12.2
	git.apache.org/thrift.git v0.13.0
	github.com/99designs/gqlgen v0.17.98
	github.com/AlecAivazis/survey/v2 v2.3.7
	github.com/AlexxIT/go2rtc v1.8.2
	github.com/Antonboom/errname v0.1.10
	github.com/Antonboom/nilnil v0.1.9
	github.com/Antonboom/testifylint v1.4.3
	github.com/Azure/azure-sdk-for-go v68.0.0+incompatible
	github.com/Azure/azure-sdk-for-go/sdk/azcore v1.21.0
	github.com/Azure/azure-sdk-for-go/sdk/azidentity v1.13.1
	github.com/Azure/azure-sdk-for-go/sdk/azidentity/cache v0.3.2
	github.com/Azure/azure-sdk-for-go/sdk/internal v1.11.2
	github.com/Azure/azure-sdk-for-go/sdk/keyvault/azkeys v0.10.0
	github.com/Azure/azure-sdk-for-go/sdk/keyvault/internal v0.7.1
	github.com/Azure/azure-sdk-for-go/sdk/messaging/azeventhubs/v2 v2.0.1
	github.com/Azure/azure-sdk-for-go/sdk/messaging/azservicebus v1.10.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/compute/armcompute/v5 v5.7.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/eventhub/armeventhub v1.3.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/internal v1.1.2
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/internal/v2 v2.0.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/internal/v3 v3.1.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/managementgroups/armmanagementgroups v1.2.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/network/armnetwork/v4 v4.3.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/resources/armdeployments v1.0.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/resources/armresources v1.2.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/resources/armresources/v3 v3.0.0
	github.com/Azure/azure-sdk-for-go/sdk/resourcemanager/storage/armstorage v1.8.1
	github.com/Azure/azure-sdk-for-go/sdk/security/keyvault/azkeys v1.4.0
	github.com/Azure/azure-sdk-for-go/sdk/security/keyvault/internal v1.2.0
	github.com/Azure/azure-sdk-for-go/sdk/storage/azblob v1.6.4
	github.com/Azure/go-autorest/autorest v0.11.30
	github.com/Azure/go-autorest/autorest/adal v0.9.22
	github.com/Azure/go-autorest/autorest/azure/auth v0.5.13
	github.com/Azure/go-autorest/autorest/azure/cli v0.4.6
	github.com/Azure/go-autorest/autorest/date v0.3.0
	github.com/Azure/go-autorest/autorest/mocks v0.4.2
	github.com/Azure/go-autorest/autorest/to v0.4.1
	github.com/Azure/go-autorest/autorest/validation v0.3.1
	github.com/BurntSushi/toml v1.6.0
	github.com/CalebQ42/squashfs v1.4.1
	github.com/ClickHouse/ch-go v0.71.0
	github.com/ClickHouse/clickhouse-go v1.5.4
	github.com/ClickHouse/clickhouse-go/v2 v2.46.0
	github.com/CycloneDX/cyclonedx-go v0.9.2
	github.com/DATA-DOG/go-sqlmock v1.5.2
	github.com/DATA-DOG/godog v0.7.13
	github.com/DataDog/datadog-api-client-go/v2 v2.17.0
	github.com/DataDog/go-sqllexer v0.2.6
	github.com/DataDog/zstd v1.5.6
	github.com/Eyevinn/mp4ff v0.53.0
	github.com/GehirnInc/crypt v0.0.0-20230320061759-8cc1b52080c5
	github.com/HdrHistogram/hdrhistogram-go v1.1.2
	github.com/Jeffail/gabs/v2 v2.7.0
	github.com/JohannesKaufmann/html-to-markdown v1.6.0
	github.com/KimMachineGun/automemlimit v0.7.5
	github.com/Masterminds/semver v1.5.0
	github.com/Masterminds/semver/v3 v3.5.0
	github.com/Masterminds/sprig/v3 v3.3.0
	github.com/Masterminds/squirrel v1.5.4
	github.com/MicahParks/jwkset v0.11.0
	github.com/MicahParks/keyfunc/v2 v2.1.0
	github.com/MicahParks/keyfunc/v3 v3.6.2
	github.com/Microsoft/go-winio v0.6.2
	github.com/NVIDIA/go-dcgm v1.4601.1
	github.com/NVIDIA/go-nvlib v0.12.0
	github.com/NVIDIA/go-nvml v0.13.4-0
	github.com/NVIDIA/mig-parted v0.8.0
	github.com/Nerzal/gocloak/v13 v13.9.0
	github.com/Netflix/go-expect v0.0.0-20220104043353-73e0943537d2
	github.com/NoL1m1ts/go-oapi-merge v1.1.2
	github.com/OneOfOne/xxhash v1.2.8
	github.com/PaesslerAG/jsonpath v0.1.1
	github.com/PaulSonOfLars/gotgbot/v2 v2.0.0-rc.31
	github.com/ProtonMail/gopenpgp/v3 v3.1.2
	github.com/PuerkitoBio/goquery v1.12.0
	github.com/RoaringBitmap/roaring/v2 v2.14.4
	github.com/Shopify/sarama v1.38.1
	github.com/ThalesIgnite/crypto11 v1.2.5
	github.com/TuyaInc/tuya_pulsar_sdk_go v0.0.0-20201113075236-46c1e459e32e
	github.com/Vonng/pg_exporter v0.8.1
	github.com/XSAM/otelsql v0.41.0
	github.com/a-h/templ v0.2.663
	github.com/a2aproject/a2a-go v0.3.3
	github.com/abema/go-mp4 v1.4.1
	github.com/agnivade/levenshtein v1.2.2
	github.com/airbusgeo/godal v0.0.16
	github.com/airbusgeo/osio v0.1.4
	github.com/alecthomas/participle v0.4.1
	github.com/alecthomas/participle/v2 v2.1.4
	github.com/alecthomas/template v0.0.0-20190718012654-fb15b899a751
	github.com/aleroyer/rsyslog_exporter v1.1.0
	github.com/alexflint/go-filemutex v1.3.0
	github.com/alicebob/miniredis/v2 v2.38.0
	github.com/alitto/pond v1.9.2
	github.com/anatol/luks.go v0.0.0-20211210165108-5d9a15b4f614
	github.com/andybalholm/brotli v1.2.7
	github.com/andybalholm/cascadia v1.3.4
	github.com/annetutil/gnetcli v1.3.29
	github.com/antchfx/htmlquery v1.3.2
	github.com/antchfx/xpath v1.3.6
	github.com/antham/ghokin/v3 v3.7.0
	github.com/anthropics/anthropic-sdk-go v1.57.0
	github.com/antihax/optional v1.0.0
	github.com/antlr/antlr4/runtime/Go/antlr/v4 v4.0.0-20230512164433-5d1fd1a340c9
	github.com/antlr4-go/antlr/v4 v4.13.1
	github.com/anttsov/curator v0.0.0-20220418135948-cfbcac4c267c
	github.com/apache/arrow-go/v18 v18.5.2-0.20260220015023-a886a5722b87
	github.com/apache/arrow/go/v13 v13.0.0-20230512153032-cd6e2a4d2b93
	github.com/apache/iceberg-go v0.5.0
	github.com/apache/thrift v0.24.0
	github.com/apparentlymart/go-cidr v1.1.0
	github.com/araddon/dateparse v0.0.0-20190510211750-d2ba70357e92
	github.com/armon/go-metrics v0.4.1
	github.com/armon/go-radix v1.0.0
	github.com/asaskevich/govalidator v0.0.0-20230301143203-a9d515a09cc2
	github.com/asticode/go-astits v1.15.0
	github.com/at-wat/ebml-go v0.17.0
	github.com/atotto/clipboard v0.1.4
	github.com/awalterschulze/gographviz v2.0.3+incompatible
	github.com/aws/aws-sdk-go v1.55.8
	github.com/aws/aws-sdk-go-v2 v1.47.0
	github.com/aws/aws-sdk-go-v2/aws/protocol/eventstream v1.7.11
	github.com/aws/aws-sdk-go-v2/config v1.32.20
	github.com/aws/aws-sdk-go-v2/credentials v1.19.19
	github.com/aws/aws-sdk-go-v2/feature/ec2/imds v1.20.0
	github.com/aws/aws-sdk-go-v2/feature/s3/manager v1.21.1
	github.com/aws/aws-sdk-go-v2/service/cognitoidentityprovider v1.74.0
	github.com/aws/aws-sdk-go-v2/service/ec2 v1.285.0
	github.com/aws/aws-sdk-go-v2/service/ecr v1.55.1
	github.com/aws/aws-sdk-go-v2/service/elasticloadbalancingv2 v1.54.6
	github.com/aws/aws-sdk-go-v2/service/kms v1.50.3
	github.com/aws/aws-sdk-go-v2/service/organizations v1.50.1
	github.com/aws/aws-sdk-go-v2/service/resourcegroupstaggingapi v1.31.6
	github.com/aws/aws-sdk-go-v2/service/route53 v1.62.5
	github.com/aws/aws-sdk-go-v2/service/s3 v1.102.2
	github.com/aws/aws-sdk-go-v2/service/secretsmanager v1.41.4
	github.com/aws/aws-sdk-go-v2/service/servicediscovery v1.39.22
	github.com/aws/aws-sdk-go-v2/service/sqs v1.42.25
	github.com/aws/aws-sdk-go-v2/service/ssm v1.68.3
	github.com/aws/aws-sdk-go-v2/service/sso v1.30.19
	github.com/aws/aws-sdk-go-v2/service/ssoadmin v1.36.14
	github.com/aws/aws-sdk-go-v2/service/ssooidc v1.36.2
	github.com/aws/aws-sdk-go-v2/service/sts v1.42.3
	github.com/aws/smithy-go v1.28.1
	github.com/aymerick/douceur v0.2.0
	github.com/aymerick/raymond v2.0.3-0.20180322193309-b565731e1464+incompatible
	github.com/beevik/etree v1.1.0
	github.com/bep/debounce v1.2.1
	github.com/bgp/stayrtr v0.6.1
	github.com/bits-and-blooms/bitset v1.24.4
	github.com/bits-and-blooms/bloom/v3 v3.5.0
	github.com/bkielbasa/cyclop v1.2.1
	github.com/blang/semver/v4 v4.0.0
	github.com/bluenviron/gortsplib/v4 v4.10.6
	github.com/bluenviron/mediacommon v1.12.4
	github.com/bmatcuk/doublestar/v4 v4.10.4
	github.com/bogdanfinn/fhttp v0.6.8
	github.com/bogdanfinn/tls-client v1.14.0
	github.com/bombsimon/wsl/v4 v4.0.1-0.20230528151643-09f4c06378eb
	github.com/boombuler/barcode v1.0.1
	github.com/bradfitz/gomemcache v0.0.0-20230611145640-acc696258285
	github.com/brianvoe/gofakeit/v6 v6.28.0
	github.com/brianvoe/gofakeit/v7 v7.18.11
	github.com/buchgr/bazel-remote/v2 v2.6.2
	github.com/bufbuild/buf v1.31.0
	github.com/bufbuild/protocompile v0.14.1
	github.com/bufbuild/protovalidate-go v0.9.2
	github.com/buger/goterm v1.0.4
	github.com/buger/jsonparser v1.2.0
	github.com/bytedance/sonic v1.15.4
	github.com/bytedance/sonic/loader v0.5.2
	github.com/c2h5oh/datasize v0.0.0-20220606134207-859f65c6625b
	github.com/caarlos0/env/v11 v11.2.2
	github.com/casbin/casbin/v2 v2.47.3
	github.com/cenkalti/backoff/v4 v4.3.0
	github.com/cenkalti/backoff/v7 v7.0.0
	github.com/cep21/circuit/v4 v4.0.0
	github.com/cert-manager/cert-manager v1.11.5
	github.com/cespare/xxhash v1.1.0
	github.com/cespare/xxhash/v2 v2.3.0
	github.com/charmbracelet/bubbles v0.21.0
	github.com/charmbracelet/bubbletea v1.3.5
	github.com/charmbracelet/glamour v0.8.0
	github.com/charmbracelet/lipgloss v1.1.0
	github.com/chzyer/readline v1.5.1
	github.com/cilium/ebpf v0.17.3
	github.com/cloudevents/sdk-go/binding/format/protobuf/v2 v2.15.0
	github.com/cloudevents/sdk-go/v2 v2.15.0
	github.com/cloudflare/backoff v0.0.0-20161212185259-647f3cdfc87a
	github.com/cloudflare/cloudflare-go v0.80.0
	github.com/cncf/xds/go v0.0.0-20260202195803-dba9d589def2
	github.com/cockroachdb/pebble v0.0.0-20221207173255-0f086d933dac
	github.com/coder/websocket v1.8.15
	github.com/confluentinc/confluent-kafka-go/v2 v2.2.0
	github.com/container-storage-interface/spec v1.10.0
	github.com/containerd/cgroups/v3 v3.1.0
	github.com/containerd/containerd v1.7.34
	github.com/containerd/containerd/v2 v2.2.0
	github.com/containerd/continuity v0.4.5
	github.com/containerd/errdefs v1.0.0
	github.com/containerd/errdefs/pkg v0.3.0
	github.com/containerd/go-cni v1.1.13
	github.com/containernetworking/cni v1.3.0
	github.com/containernetworking/plugins v1.8.0
	github.com/corazawaf/coraza/v3 v3.2.1
	github.com/coredhcp/coredhcp v0.0.0-20220602152301-a2552c5c1b7a
	github.com/coredns/caddy v1.1.4-0.20250930002214-15135a999495
	github.com/coredns/coredns v1.13.1
	github.com/coreos/go-iptables v0.8.0
	github.com/coreos/go-oidc/v3 v3.13.0
	github.com/coreos/go-systemd v0.0.0-20191104093116-d3cd4ed1dbcf
	github.com/coreos/go-systemd/v22 v22.7.0
	github.com/creack/pty v1.1.24
	github.com/crossplane/crossplane-runtime v1.19.0
	github.com/cucumber/gherkin-go/v19 v19.0.3
	github.com/cucumber/godog v0.16.0
	github.com/cucumber/messages-go/v16 v16.0.1
	github.com/czerwonk/bird_exporter v0.0.0-20231026083236-f24f1ab36c60
	github.com/czerwonk/bird_socket v0.0.0-20230831050638-df62ae583e1d
	github.com/czerwonk/testutils v0.0.0-20170526233935-dd9dabe360d4
	github.com/daku10/go-lz-string v0.0.6
	github.com/dave/dst v0.27.2
	github.com/dave/jennifer v1.7.0
	github.com/davecgh/go-spew v1.1.2-0.20180830191138-d8f796af33cc
	github.com/dchest/siphash v1.2.3
	github.com/decred/dcrd/dcrec/secp256k1/v4 v4.4.1
	github.com/deepmap/oapi-codegen v1.9.0
	github.com/denisbrodbeck/machineid v1.0.1
	github.com/denisenkom/go-mssqldb v0.12.2
	github.com/devsisters/go-applereceipt v0.0.0-20230806051143-d8eef1e6126b
	github.com/dgraph-io/ristretto v0.1.1
	github.com/dgraph-io/ristretto/v2 v2.2.0
	github.com/dgrijalva/jwt-go v3.2.0+incompatible
	github.com/dgrijalva/jwt-go/v4 v4.0.0-preview1
	github.com/dgryski/go-farm v0.0.0-20240924180020-3414d57e47da
	github.com/diegoholiveira/jsonlogic/v3 v3.9.0
	github.com/digitalocean/go-libvirt v0.0.0-20260217163227-273eaa321819
	github.com/disintegration/imaging v1.6.2
	github.com/distribution/distribution/v3 v3.0.0-20221208165359-362910506bc2
	github.com/dlclark/regexp2 v1.11.5
	github.com/dlclark/regexp2/v2 v2.2.1
	github.com/dnaeon/go-vcr v1.2.0
	github.com/dnstap/golang-dnstap v0.4.0
	github.com/docker/distribution v2.8.3+incompatible
	github.com/docker/docker v28.5.2+incompatible
	github.com/docker/go-connections v0.7.0
	github.com/docker/go-metrics v0.0.1
	github.com/dolthub/swiss v0.1.0
	github.com/dongri/phonenumber v0.1.12
	github.com/dop251/goja v0.0.0-20260701091749-b07b74453ea9
	github.com/doug-martin/goqu/v9 v9.19.0
	github.com/dustin/go-humanize v1.0.1
	github.com/ebml-go/webm v0.0.0-20221117133942-84fa5245cf70
	github.com/eclipse/paho.golang v0.22.0
	github.com/eclipse/paho.mqtt.golang v1.5.1
	github.com/elastic/go-elasticsearch/v7 v7.17.1
	github.com/elimity-com/scim v0.0.0-20220121082953-15165b1a61c8
	github.com/emersion/go-imap v1.2.1
	github.com/emiago/sipgo v1.0.0
	github.com/emicklei/go-restful/v3 v3.13.0
	github.com/emirpasic/gods/v2 v2.0.0-alpha
	github.com/envoyproxy/go-control-plane v0.14.0
	github.com/envoyproxy/go-control-plane/envoy v1.39.1-0.20260819172001-e6e3fd93e4be
	github.com/envoyproxy/go-control-plane/ratelimit v0.1.0
	github.com/evanphx/json-patch v5.9.0+incompatible
	github.com/evanphx/json-patch/v5 v5.9.11
	github.com/evanw/esbuild v0.27.0
	github.com/exaring/otelpgx v0.9.4
	github.com/expr-lang/expr v1.17.7
	github.com/facebookgo/stack v0.0.0-20160209184415-751773369052
	github.com/failsafe-go/failsafe-go v0.6.9
	github.com/fatih/color v1.19.0
	github.com/fatih/gomodifytags v1.17.1-0.20250423142747-f3939df9aa3c
	github.com/fclairamb/ftpserver v0.14.0
	github.com/fclairamb/go-log v0.6.0
	github.com/felixge/fgprof v0.9.4
	github.com/fergusstrange/embedded-postgres v1.23.0
	github.com/fernet/fernet-go v0.0.0-20240119011108-303da6aec611
	github.com/floatdrop/vanitypages v0.3.2
	github.com/florianl/go-nfqueue v1.3.1
	github.com/florianl/go-tc v0.4.8
	github.com/flosch/pongo2/v4 v4.0.2
	github.com/fluent/fluent-bit-go v0.0.0-20230515084116-b93d969da46d
	github.com/fogleman/gg v1.3.0
	github.com/forPelevin/gomoji v1.3.0
	github.com/frederic-arr/ripedb-go v0.7.0
	github.com/fsnotify/fsnotify v1.9.0
	github.com/fsouza/go-dockerclient v1.10.1
	github.com/fullstorydev/grpcurl v1.9.4
	github.com/fxamacker/cbor/v2 v2.9.1
	github.com/gabriel-vasile/mimetype v1.4.13
	github.com/gaissmai/bart v0.26.1
	github.com/gdamore/tcell/v2 v2.8.1
	github.com/georgysavva/scany/v2 v2.0.0
	github.com/getkin/kin-openapi v0.132.0
	github.com/getsentry/raven-go v0.2.0
	github.com/getsentry/sentry-go v0.34.1
	github.com/getsentry/sentry-go/echo v0.34.1
	github.com/ghodss/yaml v1.0.0
	github.com/ghostiam/protogetter v0.3.5
	github.com/gin-contrib/gzip v0.0.5
	github.com/gin-gonic/gin v1.12.0
	github.com/glebarez/go-sqlite v1.22.0
	github.com/glebarez/sqlite v1.8.0
	github.com/gliderlabs/ssh v0.3.8
	github.com/go-ble/ble v0.0.0-20220207185428-60d1eecf2633
	github.com/go-chi/chi/v5 v5.2.2
	github.com/go-chi/hostrouter v0.3.0
	github.com/go-chi/render v1.0.3
	github.com/go-cmd/cmd v1.4.2
	github.com/go-co-op/gocron/v2 v2.21.0
	github.com/go-critic/go-critic v0.9.0
	github.com/go-delve/delve v1.27.1
	github.com/go-faster/city v1.0.1
	github.com/go-faster/errors v0.7.1
	github.com/go-faster/jx v1.2.0
	github.com/go-git/go-billy/v5 v5.9.0
	github.com/go-git/go-git/v5 v5.19.2
	github.com/go-gost/gost v0.0.0-20261102125854-3d514c57230b
	github.com/go-ldap/ldap/v3 v3.4.12
	github.com/go-logr/logr v1.4.4
	github.com/go-logr/zapr v1.3.0
	github.com/go-mysql-org/go-mysql v1.14.0
	github.com/go-ole/go-ole v1.3.0
	github.com/go-openapi/analysis v0.24.1
	github.com/go-openapi/errors v0.22.4
	github.com/go-openapi/inflect v0.21.6
	github.com/go-openapi/jsonpointer v1.0.0
	github.com/go-openapi/jsonreference v1.0.0
	github.com/go-openapi/loads v0.23.2
	github.com/go-openapi/runtime v0.29.2
	github.com/go-openapi/spec v0.22.1
	github.com/go-openapi/strfmt v0.25.0
	github.com/go-openapi/swag v0.27.1
	github.com/go-openapi/swag/cmdutils v0.27.1
	github.com/go-openapi/swag/conv v0.29.1
	github.com/go-openapi/swag/fileutils v0.27.1
	github.com/go-openapi/swag/jsonname v0.25.4
	github.com/go-openapi/swag/jsonutils v0.29.1
	github.com/go-openapi/swag/jsonutils/fixtures_test v0.29.1
	github.com/go-openapi/swag/loading v0.27.1
	github.com/go-openapi/swag/mangling v0.27.1
	github.com/go-openapi/swag/netutils v0.27.1
	github.com/go-openapi/swag/pools v0.29.1
	github.com/go-openapi/swag/stringutils v0.27.1
	github.com/go-openapi/swag/typeutils v0.29.1
	github.com/go-openapi/swag/yamlutils v0.27.1
	github.com/go-openapi/validate v0.25.1
	github.com/go-pdf/fpdf v0.9.0
	github.com/go-playground/form/v4 v4.2.0
	github.com/go-playground/validator/v10 v10.30.1
	github.com/go-redis/redis v6.15.9+incompatible
	github.com/go-redis/redis/extra/rediscmd/v8 v8.11.5
	github.com/go-redis/redis/v7 v7.4.1
	github.com/go-redis/redis/v8 v8.11.5
	github.com/go-redis/redis_rate/v10 v10.0.1
	github.com/go-redsync/redsync/v4 v4.8.1
	github.com/go-resty/resty/v2 v2.17.1
	github.com/go-rod/rod v0.116.2
	github.com/go-routeros/routeros/v3 v3.0.1
	github.com/go-shiori/go-readability v0.0.0-20230421032831-c66949dfc0ad
	github.com/go-sql-driver/mysql v1.9.3
	github.com/go-stomp/stomp v2.1.4+incompatible
	github.com/go-swagger/go-swagger v0.30.5
	github.com/go-testfixtures/testfixtures/v3 v3.6.1
	github.com/go-zookeeper/zk v1.0.4
	github.com/gobwas/ws v1.4.0
	github.com/goccy/go-graphviz v0.2.9
	github.com/goccy/go-json v0.10.5
	github.com/goccy/go-yaml v1.19.2
	github.com/gocql/gocql v1.7.0
	github.com/godbus/dbus/v5 v5.2.2
	github.com/godror/godror v0.44.1
	github.com/gofrs/flock v0.12.1
	github.com/gofrs/uuid v4.4.0+incompatible
	github.com/gofrs/uuid/v5 v5.3.1
	github.com/gogo/protobuf v1.3.2
	github.com/golang-jwt/jwt/v4 v4.5.2
	github.com/golang-jwt/jwt/v5 v5.3.1
	github.com/golang-migrate/migrate/v4 v4.15.2
	github.com/golang/freetype v0.0.0-20170609003504-e2365dfdc4a0
	github.com/golang/geo v0.0.0-20230421003525-6adc56603217
	github.com/golang/groupcache v0.0.0-20241129210726-2c02b8208cf8
	github.com/golang/mock v1.7.0-rc.1
	github.com/golang/protobuf v1.5.4
	github.com/golang/snappy v1.0.0
	github.com/google/brotli v1.0.8-0.20190503095111-78e7bbc3c34b
	github.com/google/btree v1.1.3
	github.com/google/cel-go v0.29.2
	github.com/google/flatbuffers v25.12.19+incompatible
	github.com/google/gnostic v0.7.1
	github.com/google/go-attestation v0.5.1
	github.com/google/go-cmp v0.7.0
	github.com/google/go-containerregistry v0.20.6
	github.com/google/go-github/v35 v35.3.0
	github.com/google/go-jsonnet v0.21.0
	github.com/google/go-tpm v0.9.8
	github.com/google/gopacket v1.1.19
	github.com/google/jsonschema-go v0.4.3
	github.com/google/licensecheck v0.3.1
	github.com/google/nftables v0.3.1-0.20261118114458-97a5c85e1ae2
	github.com/google/osv-scalibr v0.4.5
	github.com/google/osv-scanner v1.8.1
	github.com/google/pprof v0.0.0-20260111202518-71be6bfdd440
	github.com/google/renameio/v2 v2.0.0
	github.com/google/safehtml v0.1.0
	github.com/google/shlex v0.0.0-20191202100458-e7afc7fbc510
	github.com/google/tink/go v1.7.0
	github.com/google/uuid v1.6.0
	github.com/googleapis/api-linter v1.71.0
	github.com/googleapis/api-linter/v2 v2.4.1
	github.com/googleapis/gax-go/v2 v2.27.0
	github.com/gordonklaus/ineffassign v0.0.0-20230107090616-13ace0543b28
	github.com/gorilla/csrf v1.7.3
	github.com/gorilla/css v1.0.1
	github.com/gorilla/mux v1.8.1
	github.com/gorilla/schema v1.4.1
	github.com/gorilla/sessions v1.2.1
	github.com/gorilla/websocket v1.5.4-0.20250319132907-e064f32e3674
	github.com/gosimple/slug v1.13.1
	github.com/gosimple/unidecode v1.0.1
	github.com/gosnmp/gosnmp v1.38.0
	github.com/gostaticanalysis/forcetypeassert v0.1.0
	github.com/gotd/td v0.150.0
	github.com/graphql-go/graphql v0.8.1
	github.com/graphql-go/handler v0.2.3
	github.com/grpc-ecosystem/go-grpc-middleware v1.4.0
	github.com/grpc-ecosystem/go-grpc-middleware/providers/prometheus v1.1.0
	github.com/grpc-ecosystem/go-grpc-middleware/v2 v2.3.3
	github.com/grpc-ecosystem/go-grpc-prometheus v1.2.0
	github.com/grpc-ecosystem/grpc-gateway v1.16.0
	github.com/grpc-ecosystem/grpc-gateway/v2 v2.29.0
	github.com/grpc-ecosystem/grpc-health-probe v0.4.14
	github.com/gruntwork-io/terratest v0.36.8
	github.com/haivision/srtgo v0.0.0-20211019211331-3f0cef2e19ee
	github.com/hamba/avro/v2 v2.31.0
	github.com/hanwen/go-fuse/v2 v2.9.0
	github.com/haproxytech/client-native/v5 v5.0.0
	github.com/haproxytech/config-parser/v5 v5.0.0
	github.com/haproxytech/go-logger v1.1.0
	github.com/hashicorp/consul/api v1.32.1
	github.com/hashicorp/cronexpr v1.1.3
	github.com/hashicorp/go-hclog v1.6.3
	github.com/hashicorp/go-msgpack/v2 v2.1.2
	github.com/hashicorp/go-multierror v1.1.1
	github.com/hashicorp/go-plugin v1.6.3
	github.com/hashicorp/go-retryablehttp v0.7.8
	github.com/hashicorp/go-version v1.8.0
	github.com/hashicorp/golang-lru v1.0.2
	github.com/hashicorp/golang-lru/v2 v2.0.7
	github.com/hashicorp/hcl/v2 v2.24.0
	github.com/hashicorp/memberlist v0.5.3
	github.com/hashicorp/terraform-exec v0.23.1
	github.com/hashicorp/terraform-json v0.26.0
	github.com/hashicorp/terraform-plugin-docs v0.15.0
	github.com/hashicorp/terraform-plugin-framework v1.14.1
	github.com/hashicorp/terraform-plugin-framework-validators v0.18.0
	github.com/hashicorp/terraform-plugin-go v0.26.0
	github.com/hashicorp/terraform-plugin-log v0.9.0
	github.com/hashicorp/terraform-plugin-sdk/v2 v2.36.1
	github.com/hashicorp/terraform-plugin-testing v1.12.0
	github.com/hashicorp/vault/api v1.23.0
	github.com/hashicorp/vault/api/auth/approle v0.12.0
	github.com/hashicorp/vault/api/auth/kubernetes v0.12.0
	github.com/hashicorp/yamux v0.1.2-0.20220728231903-574fd304fd65
	github.com/hasura/go-graphql-client v0.15.0
	github.com/heetch/confita v0.0.0-20181011080120-653cbec9ecff
	github.com/hinshun/vt10x v0.0.0-20220301184237-5011da428d02
	github.com/iancoleman/orderedmap v0.0.0-20190318233801-ac98e3ecb4b0
	github.com/iancoleman/strcase v0.3.0
	github.com/icholy/digest v1.1.0
	github.com/icza/bitio v1.1.0
	github.com/imdario/mergo v0.3.16
	github.com/improbable-eng/grpc-web v0.12.0
	github.com/insomniacslk/dhcp v0.0.0-20240829085014-a3a4c1f04475
	github.com/intel/govmm v0.0.0-20200602145448-7cc469641b7b
	github.com/invopop/jsonschema v0.14.0
	github.com/iovisor/gobpf v0.0.0-20200311173154-8078b203833d
	github.com/itchyny/gojq v0.12.20
	github.com/jackc/pgconn v1.14.3
	github.com/jackc/pgerrcode v0.0.0-20250907135507-afb5586c32a6
	github.com/jackc/pgio v1.0.0
	github.com/jackc/pglogrepl v0.0.0-20210731151948-9f1effd582c4
	github.com/jackc/pgproto3/v2 v2.3.3
	github.com/jackc/pgtype v1.14.4
	github.com/jackc/pgx v3.6.2+incompatible
	github.com/jackc/pgx/v4 v4.18.3
	github.com/jackc/pgx/v5 v5.9.2
	github.com/jaegertracing/jaeger v1.48.0
	github.com/jaegertracing/jaeger-idl v0.6.0
	github.com/jarcoal/httpmock v1.4.1
	github.com/jasonlvhit/gocron v0.0.0-20190121134850-6771d4b492ba
	github.com/jcmturner/gokrb5/v8 v8.4.4
	github.com/jensneuse/abstractlogger v0.0.4
	github.com/jessevdk/go-flags v1.6.1
	github.com/jhump/protoreflect v1.18.1
	github.com/jhump/protoreflect/v2 v2.0.0-beta.1
	github.com/jingyugao/rowserrcheck v1.1.1
	github.com/jinzhu/inflection v1.0.0
	github.com/jlaffaye/ftp v0.2.0
	github.com/jmattheis/goverter v1.9.2
	github.com/jmespath/go-jmespath v0.4.0
	github.com/jmespath/go-jmespath/internal/testify v1.5.1
	github.com/jmoiron/sqlx v1.4.0
	github.com/joho/godotenv v1.5.1
	github.com/jonboulle/clockwork v0.5.0
	github.com/json-iterator/go v1.1.12
	github.com/jszwec/csvutil v1.6.0
	github.com/kardianos/service v1.2.2
	github.com/karlseguin/ccache/v2 v2.0.8
	github.com/karlseguin/ccache/v3 v3.0.8
	github.com/kballard/go-shellquote v0.0.0-20180428030007-95032a82bc51
	github.com/kelseyhightower/envconfig v1.4.0
	github.com/kentik/patricia v1.2.1
	github.com/keybase/dbus v0.0.0-20220506165403-5aa21ea2c23a
	github.com/keybase/go-crypto v0.0.0-20200123153347-de78d2cb44f4
	github.com/keybase/go-keychain v0.0.1
	github.com/kisielk/og-rek v1.3.0
	github.com/klauspost/compress v1.19.0
	github.com/klauspost/cpuid/v2 v2.4.0
	github.com/klauspost/reedsolomon v1.12.0
	github.com/kljensen/snowball v0.10.0
	github.com/kolesa-team/go-webp v1.0.5
	github.com/kolide/osquery-go v0.0.0-20190113061206-be0a8de4cf1d
	github.com/kr/pretty v0.3.1
	github.com/kr/text v0.2.0
	github.com/kyoh86/exportloopref v0.1.11
	github.com/labstack/echo/v4 v4.13.4
	github.com/ledongthuc/pdf v0.0.0-20250511090121-5959a4027728
	github.com/leodido/go-urn v1.4.0
	github.com/lestrrat-go/jwx/v2 v2.0.11
	github.com/lightstep/go-expohisto v1.0.0
	github.com/lni/dragonboat/v4 v4.0.0-20240618143154-6a1623140f27
	github.com/lni/vfs v0.2.1-0.20220616104132-8852fd867376
	github.com/lorenzosaino/go-sysctl v0.3.1
	github.com/lufeee/execinquery v1.2.1
	github.com/lukasjarosch/go-docx v0.5.0
	github.com/magiconair/properties v1.8.10
	github.com/magnetde/starlark-re v0.1.4
	github.com/mailru/easyjson v0.9.0
	github.com/makiuchi-d/gozxing v0.1.1
	github.com/mandykoh/prism v0.35.3
	github.com/manifoldco/promptui v0.9.0
	github.com/mark3labs/mcp-go v0.34.0
	github.com/masahiro331/go-ext4-filesystem v0.0.0-20260423010602-fe51f5b5e52b
	github.com/mastercard/oauth1-signer-go v1.1.0
	github.com/masterzen/winrm v0.0.0-20210623064412-3b76017826b0
	github.com/mattn/go-isatty v0.0.24
	github.com/mattn/go-sqlite3 v2.0.1+incompatible
	github.com/max-messenger/max-bot-api-client-go v1.6.4
	github.com/maxence-charriere/go-app/v9 v9.8.0
	github.com/maypok86/otter/v2 v2.3.0
	github.com/mdlayher/netlink v1.11.2
	github.com/mdlayher/vsock v1.2.1
	github.com/mennanov/fieldmask-utils v1.1.4
	github.com/mennanov/fmutils v0.4.0
	github.com/mfridman/interpolate v0.0.2
	github.com/mfridman/xflag v0.1.0
	github.com/micromdm/plist v0.2.1
	github.com/miekg/dns v1.1.69
	github.com/miekg/pkcs11 v1.1.1
	github.com/mikespook/gorbac v2.3.0+incompatible
	github.com/milvus-io/milvus-sdk-go/v2 v2.4.2
	github.com/minio/md5-simd v1.1.3-0.20220930112006-92dcf22dd9de
	github.com/minio/minio-go/v7 v7.0.98
	github.com/minio/sha256-simd v1.0.0
	github.com/mistifyio/go-zfs v2.1.2-0.20190413222219-f784269be439+incompatible
	github.com/mistifyio/go-zfs/v3 v3.0.1
	github.com/mitchellh/copystructure v1.2.0
	github.com/mitchellh/go-homedir v1.1.0
	github.com/mitchellh/mapstructure v1.5.1-0.20231216201459-8508981c8b6c
	github.com/mitchellh/panicwrap v1.0.0
	github.com/mkrautz/goar v0.0.0-20150919110319-282caa8bd9da
	github.com/modelcontextprotocol/go-sdk v1.6.1
	github.com/modern-go/reflect2 v1.0.3-0.20250322232337-35a7c28c31ee
	github.com/montanaflynn/stats v0.7.1
	github.com/mrknow-all/go-oae v0.0.0-20221221002406-36600e4f6b43
	github.com/nathan-osman/go-sunrise v1.1.0
	github.com/nats-io/jwt/v2 v2.8.0
	github.com/nats-io/nats.go v1.52.0
	github.com/nats-io/nkeys v0.4.15
	github.com/nats-io/nuid v1.0.1
	github.com/ncruces/go-proxied v0.1.6
	github.com/neo4j/neo4j-go-driver/v5 v5.6.0
	github.com/neovim/go-client v1.2.1
	github.com/nexus-rpc/sdk-go v0.3.0
	github.com/nginxinc/nginx-go-crossplane v0.4.86
	github.com/nishanths/exhaustive v0.12.0
	github.com/nishanths/predeclared v0.2.2
	github.com/nttcom/pola v1.3.3
	github.com/nxadm/tail v1.4.11
	github.com/oapi-codegen/nethttp-middleware v1.1.2
	github.com/oapi-codegen/nullable v1.1.0
	github.com/oapi-codegen/oapi-codegen/v2 v2.5.0
	github.com/oapi-codegen/runtime v1.1.1
	github.com/ogen-go/ogen v1.20.3
	github.com/ohler55/ojg v1.26.1
	github.com/olekukonko/tablewriter v0.0.5
	github.com/olivere/elastic/v7 v7.0.32
	github.com/onsi/ginkgo v1.16.5
	github.com/onsi/ginkgo/v2 v2.27.4
	github.com/onsi/gomega v1.39.0
	github.com/open-policy-agent/opa v1.8.0
	github.com/open-telemetry/opentelemetry-collector-contrib/connector/spanmetricsconnector v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/exporter/fileexporter v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/exporter/prometheusexporter v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/extension/healthcheckextension v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/extension/pprofextension v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/batchpersignal v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/core/xidutils v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/golden v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/pdatatest v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/pdatautil v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/sampling v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/translator/jaeger v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/processor/cumulativetodeltaprocessor v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/processor/resourceprocessor v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/receiver/jaegerreceiver v0.144.0
	github.com/open-telemetry/opentelemetry-collector-contrib/receiver/zipkinreceiver v0.144.0
	github.com/openai/openai-go v1.12.0
	github.com/openconfig/gnmi v0.10.0
	github.com/openconfig/goyang v1.4.3
	github.com/openconfig/ygot v0.29.15
	github.com/opencontainers/go-digest v1.0.1-0.20261015205711-63db54280247
	github.com/opencontainers/image-spec v1.1.1
	github.com/opencontainers/runtime-spec v1.2.1
	github.com/openfga/api/proto v0.0.0-20250127102726-f9709139a369
	github.com/openfga/language/pkg/go v0.2.0-beta.2.0.20250220223040-ed0cfba54336
	github.com/openfga/openfga v1.8.9
	github.com/openpcc/ohttp v0.0.80
	github.com/opensearch-project/opensearch-go v1.1.0
	github.com/opensearch-project/opensearch-go/v2 v2.3.0
	github.com/opensearch-project/opensearch-go/v4 v4.1.0
	github.com/opentracing-contrib/go-grpc v0.0.0-20230205024533-5ced129e5996
	github.com/opentracing-contrib/go-stdlib v1.0.0
	github.com/opentracing/opentracing-go v1.2.0
	github.com/osrg/gobgp v0.0.0-20211201041502-6248c576b118
	github.com/osrg/gobgp/v4 v4.7.0
	github.com/otiai10/copy v1.14.1
	github.com/ozontech/allure-go v0.6.32
	github.com/ozontech/allure-go/pkg/allure v0.6.13
	github.com/ozontech/allure-go/pkg/framework v0.6.32
	github.com/package-url/packageurl-go v0.1.3
	github.com/pandatix/go-cvss v0.6.2
	github.com/pariz/gountries v0.1.6
	github.com/parquet-go/parquet-go v0.24.0
	github.com/paulmach/orb v0.12.0
	github.com/pbnjay/memory v0.0.0-20210728143218-7b4eea64cf58
	github.com/pborman/uuid v1.2.1
	github.com/pdfcpu/pdfcpu v0.11.1
	github.com/pemistahl/lingua-go v1.3.4
	github.com/peterh/liner v1.2.2
	github.com/phin1x/go-ipp v1.6.1
	github.com/pierrec/lz4 v2.6.1+incompatible
	github.com/pierrec/lz4/v4 v4.1.25
	github.com/pingcap/errors v0.11.5-0.20250523034308-74f78ae071ee
	github.com/pingcap/parser v0.0.0-20210415081931-48e7f467fd74
	github.com/pion/datachannel v1.5.10
	github.com/pion/dtls/v3 v3.1.14
	github.com/pion/ice/v4 v4.0.13
	github.com/pion/interceptor v0.1.42
	github.com/pion/logging v0.2.4
	github.com/pion/rtcp v1.2.16
	github.com/pion/rtp v1.8.26
	github.com/pion/sctp v1.8.41
	github.com/pion/sdp/v3 v3.0.18
	github.com/pion/srtp/v3 v3.0.9
	github.com/pion/transport/v3 v3.1.1
	github.com/pion/webrtc/v3 v3.3.3
	github.com/pion/webrtc/v4 v4.1.8
	github.com/pkg/browser v0.0.0-20240102092130-5ac0b6a4141c
	github.com/pkg/diff v0.0.0-20210226163009-20ebb0f2a09e
	github.com/pkg/errors v0.9.1
	github.com/pkg/sftp v1.13.8
	github.com/pkg/xattr v0.4.9
	github.com/planetscale/vtprotobuf v0.6.1-0.20240319094008-0393e58bdf10
	github.com/pmezard/go-difflib v1.0.1-0.20181226105442-5d4384ee4fb2
	github.com/polyfloyd/go-errorlint v1.4.7
	github.com/pquerna/cachecontrol v0.1.0
	github.com/pquerna/ffjson v0.0.0-20190930134022-aa0246cd15f7
	github.com/projectcalico/api v0.0.0-20220722155641-439a754a988b
	github.com/prometheus-community/pro-bing v0.6.1
	github.com/prometheus-operator/prometheus-operator/pkg/apis/monitoring v0.87.0
	github.com/prometheus-operator/prometheus-operator/pkg/client v0.87.0
	github.com/prometheus/client_golang v1.24.0
	github.com/prometheus/client_golang/exp v0.0.0-20260101091701-2cd067eb23c9
	github.com/prometheus/client_model v0.6.2
	github.com/prometheus/common v0.70.0
	github.com/prometheus/common/assets v0.2.0
	github.com/prometheus/common/sigv4 v0.1.0
	github.com/prometheus/otlptranslator v1.0.0
	github.com/prometheus/procfs v0.21.1
	github.com/prometheus/prometheus v0.309.2-0.20260113170727-c7bc56cf6c8f
	github.com/protocolbuffers/txtpbfmt v0.0.0-20250129171521-feedd8250727
	github.com/proxy-wasm/proxy-wasm-go-sdk v0.0.0-20260105142703-44c7d5847745
	github.com/pseudomuto/protoc-gen-doc v1.5.1
	github.com/qdrant/go-client v1.15.2
	github.com/qmuntal/stateless v1.8.0
	github.com/quasilyte/go-ruleguard v0.4.0
	github.com/quic-go/quic-go v0.66.0
	github.com/r3labs/diff/v3 v3.0.0
	github.com/rabbitmq/amqp091-go v1.17.0
	github.com/rafaelmartins/usbhid v0.0.0-20240923181811-9aaabf870f67
	github.com/rcrowley/go-metrics v0.0.0-20201227073835-cf1acfcdf475
	github.com/redis/go-redis/extra/rediscmd/v9 v9.18.0
	github.com/redis/go-redis/extra/redisotel/v9 v9.18.0
	github.com/redis/go-redis/v9 v9.18.0
	github.com/reinaldoborges/yubihsm-go v0.1.0
	github.com/rekby/fixenv v0.7.0
	github.com/riverqueue/river v0.26.0
	github.com/riverqueue/river/riverdriver v0.26.0
	github.com/riverqueue/river/riverdriver/riverdatabasesql v0.26.0
	github.com/riverqueue/river/riverdriver/riverpgxv5 v0.26.0
	github.com/riverqueue/river/rivershared v0.26.0
	github.com/riverqueue/river/rivertype v0.26.0
	github.com/rivo/tview v0.42.0
	github.com/rivo/uniseg v0.4.7
	github.com/robfig/cron/v3 v3.0.1
	github.com/rogpeppe/go-internal v1.15.0
	github.com/rqlite/gorqlite v0.0.0-20240122221808-a8a425b1a6aa
	github.com/rs/cors v1.11.1
	github.com/ryanrolds/sqlclosecheck v0.3.0
	github.com/safchain/ethtool v0.6.2
	github.com/saintfish/chardet v0.0.0-20230101081208-5e3ef4b5456d
	github.com/santhosh-tekuri/jsonschema/v5 v5.3.1
	github.com/santhosh-tekuri/jsonschema/v6 v6.0.1
	github.com/satori/go.uuid v1.2.0
	github.com/scim2/filter-parser/v2 v2.2.0
	github.com/sebdah/goldie/v2 v2.7.1
	github.com/segmentio/kafka-go v0.4.48
	github.com/sergi/go-diff v1.4.0
	github.com/serialx/hashring v0.0.0-20200727003509-22c0c7ab6b1b
	github.com/sethvargo/go-retry v0.3.0
	github.com/shakinm/xlsReader v0.9.12
	github.com/shirou/gopsutil v3.21.11+incompatible
	github.com/shirou/gopsutil/v3 v3.24.5
	github.com/shirou/gopsutil/v4 v4.26.4
	github.com/shopspring/decimal v1.4.0
	github.com/siddontang/go-log v0.0.0-20190221022429-1e957dd83bed
	github.com/siddontang/go-mysql v0.0.0-20200622032841-a8c16ae9a9cb
	github.com/sideshow/apns2 v0.23.0
	github.com/sigstore/sigstore v1.8.0
	github.com/sijms/go-ora/v2 v2.8.19
	github.com/sirupsen/logrus v1.9.4
	github.com/slimm609/checksec/v3 v3.1.0
	github.com/smacker/go-tree-sitter v0.0.0-20230720070738-0d0a9f78d8f8
	github.com/smallstep/certificates v0.25.2
	github.com/smallstep/cli v0.25.1
	github.com/smallstep/nosql v0.6.0
	github.com/smallstep/pkcs7 v0.1.1
	github.com/smira/go-statsd v1.3.2
	github.com/sony/gobreaker v1.0.0
	github.com/sony/gobreaker/v2 v2.4.0
	github.com/sony/sonyflake v1.2.0
	github.com/sparrc/go-ping v0.0.0-20190613174326-4e5b6552494c
	github.com/spf13/afero v1.15.0
	github.com/spf13/afero/sftpfs v1.15.0
	github.com/spf13/cast v1.7.1
	github.com/spf13/cobra v1.10.2
	github.com/spf13/pflag v1.0.10
	github.com/spf13/viper v1.20.1
	github.com/spiral/endure v1.0.4
	github.com/spiral/goridge/v3 v3.2.7
	github.com/spiral/roadrunner/v2 v2.4.0
	github.com/sqlc-dev/sqlc v1.30.0
	github.com/ssgreg/nlreturn/v2 v2.2.1
	github.com/stephen-mcelhose/drain-go v1.0.0
	github.com/streadway/amqp v1.0.0
	github.com/stretchr/testify v1.12.1
	github.com/stripe/krl v0.0.0-20220202203423-9dc12b164150
	github.com/strongswan/govici v0.8.2
	github.com/swaggo/echo-swagger v1.4.1
	github.com/swaggo/files/v2 v2.0.0
	github.com/swaggo/http-swagger/v2 v2.0.1
	github.com/swaggo/swag v1.16.3
	github.com/tarm/serial v0.0.0-20180830185346-98f6abe2eb07
	github.com/tc-hib/winres v0.2.0
	github.com/tdewolff/minify/v2 v2.20.37
	github.com/temporalio/cli v1.4.1
	github.com/temporalio/omes v1.0.0
	github.com/temporalio/omes/workers/go v0.0.0-20240701113332-211647aa9dae
	github.com/temporalio/ringpop-go v0.1.0
	github.com/temporalio/sqlparser v0.1.0
	github.com/temporalio/ui-server/v2 v2.42.1
	github.com/terminalstatic/go-xsd-validate v0.1.6
	github.com/testcontainers/testcontainers-go v0.42.0
	github.com/tidwall/gjson v1.19.0
	github.com/tidwall/sjson v1.2.5
	github.com/tiktoken-go/tokenizer v0.7.0
	github.com/timakin/bodyclose v0.0.0-20230421092635-574207250966
	github.com/timonwong/loggercheck v0.11.0
	github.com/tink-crypto/tink-go/v2 v2.6.0
	github.com/tinylib/msgp v1.6.3
	github.com/tmccombs/hcl2json v0.5.0
	github.com/tommy-muehle/go-mnd/v2 v2.5.1
	github.com/trim21/go-phpserialize v0.1.4
	github.com/trinodb/trino-go-client v0.313.0
	github.com/tus/tusd v1.4.0
	github.com/twmb/franz-go v1.17.1
	github.com/twmb/franz-go/pkg/kadm v1.12.0
	github.com/twmb/franz-go/pkg/kmsg v1.8.0
	github.com/twmb/murmur3 v1.2.0
	github.com/uber-go/tally v3.5.0+incompatible
	github.com/uber-go/tally/v4 v4.1.17
	github.com/uber/h3-go/v4 v4.3.0
	github.com/uber/jaeger-client-go v2.30.0+incompatible
	github.com/uber/jaeger-lib v2.4.1+incompatible
	github.com/ugorji/go/codec v1.3.1
	github.com/ulikunitz/xz v0.5.15
	github.com/urfave/cli v1.22.17
	github.com/urfave/cli/v2 v2.27.7
	github.com/urfave/cli/v3 v3.14.0
	github.com/vakenbolt/go-test-report v0.9.3
	github.com/valkey-io/valkey-go v1.0.66
	github.com/valkey-io/valkey-go/mock v1.0.66
	github.com/valkey-io/valkey-go/valkeycompat v1.0.60
	github.com/valkey-io/valkey-go/valkeyhook v1.0.66
	github.com/valkey-io/valkey-go/valkeyotel v1.0.66
	github.com/valyala/fastjson v1.6.4
	github.com/valyala/fasttemplate v1.2.2
	github.com/vbauerster/mpb v3.4.0+incompatible
	github.com/vbauerster/mpb/v8 v8.7.1
	github.com/vektah/gqlparser/v2 v2.5.64
	github.com/vertica/vertica-sql-go v1.3.3
	github.com/vishvananda/netlink v1.3.1
	github.com/vishvananda/netns v0.0.5
	github.com/vmihailenco/msgpack v4.0.4+incompatible
	github.com/vmihailenco/msgpack/v4 v4.3.13
	github.com/vmihailenco/msgpack/v5 v5.4.1
	github.com/vrischmann/envconfig v1.3.0
	github.com/wI2L/jsondiff v0.6.0
	github.com/walkerus/go-wiremock v1.3.0
	github.com/weppos/publicsuffix-go v0.50.0
	github.com/wk8/go-win-iscsidsc v0.0.0-20190724224204-4e4ffe953c77
	github.com/wneessen/go-mail v0.5.2
	github.com/wundergraph/astjson v1.1.0
	github.com/wundergraph/go-arena v1.3.0
	github.com/wundergraph/graphql-go-tools/v2 v2.13.2
	github.com/xanzy/go-gitlab v0.73.1
	github.com/xdg-go/scram v1.2.0
	github.com/xdg-go/stringprep v1.0.4
	github.com/xitongsys/parquet-go v1.6.2
	github.com/xlab/treeprint v1.2.0
	github.com/xuri/excelize/v2 v2.10.0
	github.com/yandex-cloud/go-genproto v0.130.0
	github.com/yandex-cloud/go-sdk v0.35.0
	github.com/yandex-cloud/go-sdk/services/marketplace/stacklandlicenseapi v0.0.20
	github.com/yandex-cloud/go-sdk/v2 v2.94.0
	github.com/yandex-cloud/kms-clients-go/yckmstink v0.0.0-20200608135605-a61de9ba71a6
	github.com/yandex/pandora v0.5.3
	github.com/yanet-platform/ipfw-go v0.2.0
	github.com/yanet-platform/xnetip v0.2.0
	github.com/ybbus/jsonrpc/v3 v3.1.1
	github.com/ydb-platform/fq-connector-go v0.9.3-rc.1
	github.com/ydb-platform/ydb-go-genproto v0.0.0-20261203151458-31e18c080d07
	github.com/ydb-platform/ydb-go-sdk-auth-environ v0.5.2
	github.com/ydb-platform/ydb-go-sdk-metrics v0.18.0
	github.com/ydb-platform/ydb-go-sdk-opentracing v0.15.2
	github.com/ydb-platform/ydb-go-sdk-otel v0.11.0
	github.com/ydb-platform/ydb-go-sdk-prometheus v0.12.1
	github.com/ydb-platform/ydb-go-sdk-prometheus/v2 v2.0.1
	github.com/ydb-platform/ydb-go-sdk-zap v0.16.2
	github.com/ydb-platform/ydb-go-sdk-zerolog v0.14.1
	github.com/ydb-platform/ydb-go-sdk/v3 v3.159.13
	github.com/ydb-platform/ydb-go-yc v0.12.3
	github.com/ydb-platform/ydb-go-yc-metadata v0.6.1
	github.com/ydb-platform/ydbops v0.0.28
	github.com/yourbasic/graph v0.0.0-20210606180040-8ecfec1c2869
	github.com/ysmood/gson v0.7.3
	github.com/yuin/goldmark v1.8.2
	github.com/yuin/gopher-lua v1.1.1
	github.com/zaf/g711 v0.0.0-20220109202201-cf0017bf0359
	github.com/zclconf/go-cty v1.17.0
	github.com/zeebo/bencode v1.0.0
	github.com/zeebo/xxh3 v1.1.0
	github.com/zhangjianweibj/prometheus-libvirt-exporter v1.1.0
	github.com/zimmski/go-mutesting v0.0.0-20210610104036-6d9217011a00
	gitlab.com/metakeule/fmtdate v1.2.2
	go.einride.tech/aip v0.79.0
	go.etcd.io/bbolt v1.5.0
	go.etcd.io/etcd v0.5.0-alpha.5.0.20240613141046-5cd1d285d744
	go.etcd.io/etcd/api/v3 v3.7.0
	go.etcd.io/etcd/client/pkg/v3 v3.7.0
	go.etcd.io/etcd/raft/v3 v3.5.21
	go.etcd.io/etcd/server/v3 v3.7.0
	go.etcd.io/raft/v3 v3.7.0
	go.lsp.dev/jsonrpc2 v0.10.0
	go.lsp.dev/protocol v0.12.0
	go.lsp.dev/uri v0.3.0
	go.mongodb.org/mongo-driver v1.17.6
	go.mongodb.org/mongo-driver/v2 v2.7.0
	go.mozilla.org/pkcs7 v0.9.0
	go.opencensus.io v0.24.0
	go.opentelemetry.io/collector v0.144.0
	go.opentelemetry.io/collector/client v1.50.0
	go.opentelemetry.io/collector/component v1.50.0
	go.opentelemetry.io/collector/component/componentstatus v0.144.0
	go.opentelemetry.io/collector/component/componenttest v0.144.0
	go.opentelemetry.io/collector/config/configauth v1.50.0
	go.opentelemetry.io/collector/config/configcompression v1.50.0
	go.opentelemetry.io/collector/config/configgrpc v0.144.0
	go.opentelemetry.io/collector/config/confighttp v0.144.0
	go.opentelemetry.io/collector/config/configmiddleware v1.50.0
	go.opentelemetry.io/collector/config/confignet v1.50.0
	go.opentelemetry.io/collector/config/configopaque v1.50.0
	go.opentelemetry.io/collector/config/configoptional v1.50.0
	go.opentelemetry.io/collector/config/configretry v1.50.0
	go.opentelemetry.io/collector/config/configtelemetry v0.144.0
	go.opentelemetry.io/collector/config/configtls v1.50.0
	go.opentelemetry.io/collector/config/internal v0.82.0
	go.opentelemetry.io/collector/confmap v1.50.0
	go.opentelemetry.io/collector/confmap/provider/envprovider v1.50.0
	go.opentelemetry.io/collector/confmap/provider/fileprovider v1.50.0
	go.opentelemetry.io/collector/confmap/provider/httpprovider v1.50.0
	go.opentelemetry.io/collector/confmap/provider/yamlprovider v1.50.0
	go.opentelemetry.io/collector/confmap/xconfmap v0.144.0
	go.opentelemetry.io/collector/connector v0.144.0
	go.opentelemetry.io/collector/connector/connectortest v0.144.0
	go.opentelemetry.io/collector/connector/xconnector v0.144.0
	go.opentelemetry.io/collector/consumer v1.50.0
	go.opentelemetry.io/collector/consumer/consumererror v0.144.0
	go.opentelemetry.io/collector/consumer/consumererror/xconsumererror v0.144.0
	go.opentelemetry.io/collector/consumer/consumertest v0.144.0
	go.opentelemetry.io/collector/consumer/xconsumer v0.144.0
	go.opentelemetry.io/collector/exporter v1.50.0
	go.opentelemetry.io/collector/exporter/debugexporter v0.144.0
	go.opentelemetry.io/collector/exporter/exporterhelper v0.144.0
	go.opentelemetry.io/collector/exporter/exporterhelper/xexporterhelper v0.144.0
	go.opentelemetry.io/collector/exporter/exportertest v0.144.0
	go.opentelemetry.io/collector/exporter/otlpexporter v0.144.0
	go.opentelemetry.io/collector/exporter/xexporter v0.144.0
	go.opentelemetry.io/collector/extension v1.50.0
	go.opentelemetry.io/collector/extension/auth v0.82.0
	go.opentelemetry.io/collector/extension/extensionauth v1.50.0
	go.opentelemetry.io/collector/extension/extensionauth/extensionauthtest v0.144.0
	go.opentelemetry.io/collector/extension/extensioncapabilities v0.144.0
	go.opentelemetry.io/collector/extension/extensionmiddleware v0.144.0
	go.opentelemetry.io/collector/extension/extensionmiddleware/extensionmiddlewaretest v0.144.0
	go.opentelemetry.io/collector/extension/extensiontest v0.144.0
	go.opentelemetry.io/collector/extension/xextension v0.144.0
	go.opentelemetry.io/collector/extension/zpagesextension v0.144.0
	go.opentelemetry.io/collector/featuregate v1.52.0
	go.opentelemetry.io/collector/internal/componentalias v0.144.0
	go.opentelemetry.io/collector/internal/fanoutconsumer v0.144.0
	go.opentelemetry.io/collector/internal/memorylimiter v0.144.0
	go.opentelemetry.io/collector/internal/sharedcomponent v0.144.0
	go.opentelemetry.io/collector/internal/telemetry v0.144.0
	go.opentelemetry.io/collector/internal/testutil v0.146.1
	go.opentelemetry.io/collector/otelcol v0.144.0
	go.opentelemetry.io/collector/otelcol/otelcoltest v0.144.0
	go.opentelemetry.io/collector/pdata v1.52.0
	go.opentelemetry.io/collector/pdata/pprofile v0.144.0
	go.opentelemetry.io/collector/pdata/testdata v0.144.0
	go.opentelemetry.io/collector/pdata/xpdata v0.144.0
	go.opentelemetry.io/collector/pipeline v1.50.0
	go.opentelemetry.io/collector/pipeline/xpipeline v0.144.0
	go.opentelemetry.io/collector/processor v1.50.0
	go.opentelemetry.io/collector/processor/batchprocessor v0.144.0
	go.opentelemetry.io/collector/processor/memorylimiterprocessor v0.144.0
	go.opentelemetry.io/collector/processor/processorhelper v0.144.0
	go.opentelemetry.io/collector/processor/processorhelper/xprocessorhelper v0.144.0
	go.opentelemetry.io/collector/processor/processortest v0.144.0
	go.opentelemetry.io/collector/processor/xprocessor v0.144.0
	go.opentelemetry.io/collector/receiver v1.50.0
	go.opentelemetry.io/collector/receiver/otlpreceiver v0.144.0
	go.opentelemetry.io/collector/receiver/receiverhelper v0.144.0
	go.opentelemetry.io/collector/receiver/receivertest v0.144.0
	go.opentelemetry.io/collector/receiver/xreceiver v0.144.0
	go.opentelemetry.io/collector/scraper v0.144.0
	go.opentelemetry.io/collector/scraper/scraperhelper v0.144.0
	go.opentelemetry.io/collector/semconv v0.128.1-0.20250610090210-188191247685
	go.opentelemetry.io/collector/service v0.144.0
	go.opentelemetry.io/collector/service/hostcapabilities v0.144.0
	go.opentelemetry.io/collector/service/telemetry/telemetrytest v0.144.0
	go.opentelemetry.io/contrib/bridges/otelzap v0.15.0
	go.opentelemetry.io/contrib/instrumentation/github.com/aws/aws-sdk-go-v2/otelaws v0.68.0
	go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc v0.68.0
	go.opentelemetry.io/contrib/instrumentation/net/http/httptrace/otelhttptrace v0.64.0
	go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp v0.69.0
	go.opentelemetry.io/contrib/propagators/b3 v1.41.0
	go.opentelemetry.io/contrib/propagators/jaeger v1.41.0
	go.opentelemetry.io/otel v1.47.0
	go.opentelemetry.io/otel/bridge/opencensus v0.45.0
	go.opentelemetry.io/otel/bridge/opentracing v1.28.0
	go.opentelemetry.io/otel/exporters/jaeger v1.17.0
	go.opentelemetry.io/otel/exporters/otlp/internal/retry v1.16.0
	go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploggrpc v0.17.0
	go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp v0.17.0
	go.opentelemetry.io/otel/exporters/otlp/otlpmetric v0.42.0
	go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetricgrpc v1.42.0
	go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp v1.43.0
	go.opentelemetry.io/otel/exporters/otlp/otlptrace v1.44.0
	go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracegrpc v1.44.0
	go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp v1.43.0
	go.opentelemetry.io/otel/exporters/prometheus v0.63.0
	go.opentelemetry.io/otel/exporters/stdout/stdoutlog v0.17.0
	go.opentelemetry.io/otel/exporters/stdout/stdoutmetric v1.47.0
	go.opentelemetry.io/otel/exporters/stdout/stdouttrace v1.41.0
	go.opentelemetry.io/otel/log v1.47.0
	go.opentelemetry.io/otel/log/logtest v0.16.0
	go.opentelemetry.io/otel/metric v1.47.0
	go.opentelemetry.io/otel/metric/x v0.69.0
	go.opentelemetry.io/otel/sdk v1.47.0
	go.opentelemetry.io/otel/sdk/log v0.19.0
	go.opentelemetry.io/otel/sdk/log/logtest v0.17.0
	go.opentelemetry.io/otel/sdk/metric v1.47.0
	go.opentelemetry.io/otel/trace v1.47.0
	go.opentelemetry.io/proto/otlp v1.11.0
	go.starlark.net v0.0.0-20260708150628-5395d018f003
	go.step.sm/cli-utils v0.8.0
	go.step.sm/crypto v0.38.0
	go.temporal.io/api v1.53.0
	go.temporal.io/sdk v1.36.0
	go.temporal.io/sdk/contrib/envconfig v0.1.0
	go.temporal.io/sdk/contrib/opentelemetry v0.3.1-0.20231014000700-06c90fb36987
	go.temporal.io/sdk/contrib/resourcetuner v0.0.0-20250827165853-0353a6d6a68d
	go.temporal.io/sdk/contrib/tally v0.2.1-0.20231129171107-288a04f72145
	go.temporal.io/sdk/contrib/tools/workflowcheck v0.4.0
	go.temporal.io/server v1.29.6
	go.uber.org/atomic v1.11.0
	go.uber.org/automaxprocs v1.6.0
	go.uber.org/fx v1.24.0
	go.uber.org/goleak v1.3.0
	go.uber.org/mock v0.6.0
	go.uber.org/multierr v1.11.0
	go.uber.org/nilaway v0.0.0-20260213150243-937701de96c7
	go.uber.org/ratelimit v0.3.1
	go.uber.org/zap v1.28.0
	go.uber.org/zap/exp v0.3.0
	go.withmatt.com/connect-brotli v0.4.0
	go.yaml.in/yaml/v3 v3.0.5
	go.yaml.in/yaml/v4 v4.0.0-rc.5
	gocloud.dev v0.46.0
	gocv.io/x/gocv v0.39.0
	golang.org/x/arch v0.28.0
	golang.org/x/crypto v0.58.0
	golang.org/x/exp v0.0.0-20260410095643-746e56fc9e2f
	golang.org/x/image v0.32.0
	golang.org/x/mod v0.42.0
	golang.org/x/net v0.61.0
	golang.org/x/oauth2 v0.37.0
	golang.org/x/sync v0.24.0
	golang.org/x/sys v0.49.0
	golang.org/x/term v0.47.0
	golang.org/x/text v0.43.0
	golang.org/x/time v0.16.0
	golang.org/x/tools v0.52.0
	golang.org/x/tools/go/expect v0.1.1-deprecated
	golang.org/x/tools/go/packages/packagestest v0.1.1-deprecated
	golang.org/x/tools/godoc v0.1.0-deprecated
	golang.org/x/xerrors v0.0.0-20240903120638-7835f813f4da
	golang.yandex/di v1.0.1
	golang.yandex/di/digrpc v1.0.0
	golang.yandex/hasql v1.1.1
	golang.yandex/hasql/v2 v2.1.1
	golang.yandex/linters v1.3.3
	gomodules.xyz/jsonpatch/v2 v2.4.0
	gonum.org/v1/gonum v0.17.0
	google.golang.org/api v0.304.0
	google.golang.org/genai v1.40.0
	google.golang.org/genproto v0.0.0-20261026165753-2ffab32bce7e
	google.golang.org/genproto/googleapis/api v0.0.0-20261026165753-2ffab32bce7e
	google.golang.org/genproto/googleapis/rpc v0.0.0-20261019180522-ce908d29299b
	google.golang.org/grpc v1.85.0
	google.golang.org/grpc/cmd/protoc-gen-go-grpc v1.5.1
	google.golang.org/grpc/examples v0.0.0-20250407062114-b368379ef8f6
	google.golang.org/grpc/gcp/observability v1.0.1
	google.golang.org/grpc/security/advancedtls v1.0.0
	google.golang.org/grpc/stats/opencensus v1.0.0
	google.golang.org/protobuf v1.36.12
	gopkg.in/bluesuncorp/validator.v9 v9.10.0
	gopkg.in/check.v1 v1.0.0-20201130134442-10cb98267c6c
	gopkg.in/gographics/imagick.v2 v2.5.0
	gopkg.in/hraban/opus.v2 v2.0.0-20230925203106-0188a62cb302
	gopkg.in/inf.v0 v0.9.1
	gopkg.in/ini.v1 v1.67.0
	gopkg.in/mcuadros/go-syslog.v2 v2.3.0
	gopkg.in/natefinch/lumberjack.v2 v2.2.1
	gopkg.in/square/go-jose.v2 v2.6.0
	gopkg.in/telebot.v3 v3.3.8
	gopkg.in/tucnak/telebot.v2 v2.4.0
	gopkg.in/yaml.v2 v2.4.0
	gopkg.in/yaml.v3 v3.0.1
	gorm.io/driver/mysql v1.5.7
	gorm.io/driver/postgres v1.5.7
	gorm.io/driver/sqlite v1.5.7
	gorm.io/gorm v1.25.12
	gorm.io/plugin/dbresolver v1.5.3
	helm.sh/helm/v3 v3.11.3
	honnef.co/go/tools v0.8.1
	k8s.io/api v0.37.2
	k8s.io/apiextensions-apiserver v0.37.2
	k8s.io/apimachinery v0.37.2
	k8s.io/apiserver v0.37.2
	k8s.io/cli-runtime v0.34.3
	k8s.io/client-go v0.37.2
	k8s.io/component-base v0.37.2
	k8s.io/cri-api v0.34.1
	k8s.io/klog/v2 v2.140.0
	k8s.io/kube-aggregator v0.37.2
	k8s.io/kube-openapi v0.0.0-20260721132016-d427ff9ee9ad
	k8s.io/kubelet v0.36.3
	k8s.io/kubernetes v1.26.1
	k8s.io/utils v0.0.0-20260626114624-be93311217bd
	mvdan.cc/gofumpt v0.10.0
	mvdan.cc/xurls/v2 v2.6.0
	nhooyr.io/websocket v1.8.17
	oras.land/oras-go/v2 v2.6.0
	rsc.io/omap v1.2.0
	rsc.io/ordered v1.1.1
	sigs.k8s.io/controller-runtime v0.25.2
	sigs.k8s.io/kustomize/api v0.20.1
	sigs.k8s.io/kustomize/kyaml v0.20.1
	sigs.k8s.io/structured-merge-diff/v6 v6.4.2
	sigs.k8s.io/yaml v1.6.0
	software.sslmate.com/src/go-pkcs12 v0.7.3
	src.yandex.cloud/yc/quantum/license/lib v0.0.0-20261221112906-fe7f6bdae6ab
	tags.cncf.io/container-device-interface/specs-go v1.0.0
)

require (
	atomicgo.dev/assert v0.0.2 // indirect
	atomicgo.dev/cursor v0.2.0 // indirect
	atomicgo.dev/keyboard v0.2.9 // indirect
	atomicgo.dev/schedule v0.1.0 // indirect
	bazil.org/fuse v0.0.0-20200524192727-fb710f7dfd05 // indirect
	bitbucket.org/creachadair/stringset v0.0.14 // indirect
	buf.build/gen/go/connectrpc/eliza/connectrpc/go v1.13.0-20230913231627-233fca715f49.1 // indirect
	buf.build/gen/go/connectrpc/eliza/grpc/go v1.4.0-20230727061922-edc8ae343b96.2 // indirect
	buf.build/gen/go/connectrpc/eliza/protocolbuffers/go v1.35.2-20230913231627-233fca715f49.1 // indirect
	buf.build/go/protoyaml v0.6.0 // indirect
	cel.dev/expr v0.25.3 // indirect
	code.cloudfoundry.org/clock v1.1.0 // indirect
	code.gitea.io/sdk/gitea v0.19.0 // indirect
	codeberg.org/go-fonts/dejavu v0.4.0 // indirect
	codeberg.org/go-fonts/liberation v0.5.0 // indirect
	codeberg.org/go-latex/latex v0.2.0 // indirect
	collectd.org v0.6.0 // indirect
	connectrpc.com/grpcreflect v1.2.0 // indirect
	connectrpc.com/otelconnect v0.9.0 // indirect
	contrib.go.opencensus.io/exporter/aws v0.0.0-20200617204711-c478e41e60e9 // indirect
	contrib.go.opencensus.io/exporter/ocagent v0.7.0 // indirect
	contrib.go.opencensus.io/exporter/stackdriver v0.13.15-0.20230702191903-2de6d2748484 // indirect
	contrib.go.opencensus.io/integrations/ocsql v0.1.7 // indirect
	contrib.go.opencensus.io/resource v0.1.2 // indirect
	cuelabs.dev/go/oci/ociregistry v0.0.0-20250304105642-27e071d2c9b1 // indirect
	cyphar.com/go-pathrs v0.2.2 // indirect
	dario.cat/mergo v1.0.2 // indirect
	deps.dev/api/v3 v3.0.0-20250903005441-604c45d5b44b // indirect
	deps.dev/api/v3alpha v0.0.0-20250903005441-604c45d5b44b // indirect
	deps.dev/util/maven v0.0.0-20251104021112-20ad94767ddf // indirect
	deps.dev/util/pypi v0.0.0-20250903005441-604c45d5b44b // indirect
	deps.dev/util/resolve v0.0.0-20250903005441-604c45d5b44b // indirect
	deps.dev/util/semver v0.0.0-20250903005441-604c45d5b44b // indirect
	dmitri.shuralyov.com/gpu/mtl v0.0.0-20221208032759-85de2813cf6b // indirect
	eliasnaur.com/font v0.0.0-20230308162249-dd43949cb42d // indirect
	filippo.io/edwards25519 v1.2.0 // indirect
	gioui.org v0.8.0 // indirect
	gioui.org/cpu v0.0.0-20220412190645-f1e9e8c3b1f7 // indirect
	gioui.org/shader v1.0.8 // indirect
	git.sr.ht/~sbinet/gg v0.7.0 // indirect
	github.com/AdaLogics/go-fuzz-headers v0.0.0-20240806141605-e8a1dd7889d6 // indirect
	github.com/AdamKorcz/go-118-fuzz-build v0.0.0-20231105174938-2b5cbb29f3e2 // indirect
	github.com/AlekSi/pushover v0.1.0 // indirect
	github.com/AndreasBriese/bbloom v0.0.0-20190825152654-46b345b51c96 // indirect
	github.com/Azure/azure-amqp-common-go/v3 v3.2.3 // indirect
	github.com/Azure/azure-amqp-common-go/v4 v4.2.0 // indirect
	github.com/Azure/azure-event-hubs-go/v3 v3.3.20 // indirect
	github.com/Azure/azure-pipeline-go v0.2.3 // indirect
	github.com/Azure/azure-storage-blob-go v0.15.0 // indirect
	github.com/Azure/go-amqp v1.5.1 // indirect
	github.com/Azure/go-ansiterm v0.0.0-20250102033503-faa5f7b0171c // indirect
	github.com/Azure/go-autorest v14.2.0+incompatible // indirect
	github.com/Azure/go-autorest/logger v0.2.1 // indirect
	github.com/Azure/go-autorest/tracing v0.6.0 // indirect
	github.com/Azure/go-ntlmssp v0.1.1 // indirect
	github.com/AzureAD/microsoft-authentication-extensions-for-go/cache v0.1.1 // indirect
	github.com/AzureAD/microsoft-authentication-library-for-go v1.7.0 // indirect
	github.com/BurntSushi/xgb v0.0.0-20210121224620-deaf085860bc // indirect
	github.com/ChrisTrenkamp/goxpath v0.0.0-20210404020558-97928f7e12b6 // indirect
	github.com/CloudyKit/fastprinter v0.0.0-20200109182630-33d98a066a53 // indirect
	github.com/CloudyKit/jet v2.1.3-0.20180809161101-62edd43e4f88+incompatible // indirect
	github.com/CloudyKit/jet/v3 v3.0.1 // indirect
	github.com/CloudyKit/jet/v6 v6.2.0 // indirect
	github.com/Code-Hex/go-generics-cache v1.5.1 // indirect
	github.com/DATA-DOG/go-txdb v0.1.5 // indirect
	github.com/DataDog/appsec-internal-go v1.13.0 // indirect
	github.com/DataDog/datadog-agent/comp/core/tagger/origindetection v0.67.0 // indirect
	github.com/DataDog/datadog-agent/pkg/obfuscate v0.67.0 // indirect
	github.com/DataDog/datadog-agent/pkg/proto v0.67.0 // indirect
	github.com/DataDog/datadog-agent/pkg/remoteconfig/state v0.69.0 // indirect
	github.com/DataDog/datadog-agent/pkg/trace v0.67.0 // indirect
	github.com/DataDog/datadog-agent/pkg/util/log v0.67.0 // indirect
	github.com/DataDog/datadog-agent/pkg/util/scrubber v0.67.0 // indirect
	github.com/DataDog/datadog-agent/pkg/version v0.67.0 // indirect
	github.com/DataDog/datadog-go v4.8.3+incompatible // indirect
	github.com/DataDog/datadog-go/v5 v5.6.0 // indirect
	github.com/DataDog/dd-trace-go/v2 v2.2.3 // indirect
	github.com/DataDog/go-libddwaf/v2 v2.4.2 // indirect
	github.com/DataDog/go-libddwaf/v4 v4.3.2 // indirect
	github.com/DataDog/go-runtime-metrics-internal v0.0.4-0.20250721125240-fdf1ef85b633 // indirect
	github.com/DataDog/go-tuf v1.1.0-0.5.2 // indirect
	github.com/DataDog/opentelemetry-mapping-go/pkg/otlp/attributes v0.27.0 // indirect
	github.com/DataDog/sketches-go v1.4.7 // indirect
	github.com/DefangLabs/secret-detector v0.0.0-20250403165618-22662109213e // indirect
	github.com/DmitriyVTitov/size v1.5.0 // indirect
	github.com/GoogleCloudPlatform/cloudsql-proxy v1.37.13 // indirect
	github.com/GoogleCloudPlatform/grpc-gcp-go v1.3.0 // indirect
	github.com/GoogleCloudPlatform/grpc-gcp-go/grpcgcp v1.6.0 // indirect
	github.com/GoogleCloudPlatform/k8s-cloud-provider v1.20.0 // indirect
	github.com/GoogleCloudPlatform/opentelemetry-operations-go/detectors/gcp v1.35.0 // indirect
	github.com/GoogleCloudPlatform/opentelemetry-operations-go/exporter/metric v0.55.0 // indirect
	github.com/GoogleCloudPlatform/opentelemetry-operations-go/exporter/trace v1.31.0 // indirect
	github.com/GoogleCloudPlatform/opentelemetry-operations-go/internal/cloudmock v0.55.0 // indirect
	github.com/GoogleCloudPlatform/opentelemetry-operations-go/internal/resourcemapping v0.55.0 // indirect
	github.com/GoogleCloudPlatform/opentelemetry-operations-go/propagator v0.55.0 // indirect
	github.com/Graylog2/go-gelf v0.0.0-20170811154226-7ebf4f536d8f // indirect
	github.com/JohnCGriffin/overflow v0.0.0-20211019200055-46fa312c352c // indirect
	github.com/Joker/hpp v1.0.0 // indirect
	github.com/Joker/jade v1.1.3 // indirect
	github.com/JuulLabs-OSS/cbgo v0.0.1 // indirect
	github.com/Knetic/govaluate v3.0.1-0.20171022003610-9aa49832a739+incompatible // indirect
	github.com/KyleBanks/depth v1.2.1 // indirect
	github.com/MakeNowJust/heredoc v1.0.0 // indirect
	github.com/MarvinJWendt/testza v0.5.2 // indirect
	github.com/Masterminds/goutils v1.1.1 // indirect
	github.com/Masterminds/sprig v2.22.0+incompatible // indirect
	github.com/Masterminds/vcs v1.13.3 // indirect
	github.com/MichaelTJones/walk v0.0.0-20161122175330-4748e29d5718 // indirect
	github.com/Microsoft/hcsshim v0.14.0-rc.1 // indirect
	github.com/Microsoft/hcsshim/test v0.0.0-20210227013316-43a75bb4edd3 // indirect
	github.com/NYTimes/gziphandler v1.1.1 // indirect
	github.com/Nvveen/Gotty v0.0.0-20120604004816-cd527374f1e5 // indirect
	github.com/OpenDNS/vegadns2client v0.0.0-20180418235048-a3fa4a771d87 // indirect
	github.com/PaesslerAG/gval v1.2.1 // indirect
	github.com/ProtonMail/go-crypto v1.1.6 // indirect
	github.com/ProtonMail/go-mime v0.0.0-20230322103455-7d82a3887f2f // indirect
	github.com/PuerkitoBio/purell v1.2.0 // indirect
	github.com/PuerkitoBio/urlesc v0.0.0-20170810143723-de5bf2ad4578 // indirect
	github.com/RackSec/srslog v0.0.0-20180709174129-a4725f04ec91 // indirect
	github.com/RaveNoX/go-jsonmerge v1.0.0 // indirect
	github.com/Sereal/Sereal/Go/sereal v0.0.0-20231009093132-b9187f1a92c6 // indirect
	github.com/SherClockHolmes/webpush-go v1.2.0 // indirect
	github.com/Shopify/goreferrer v0.0.0-20240724165105-aceaa0259138 // indirect
	github.com/Shopify/logrus-bugsnag v0.0.0-20171204204709-577dee27f20d // indirect
	github.com/Shopify/toxiproxy v2.1.4+incompatible // indirect
	github.com/Shopify/toxiproxy/v2 v2.5.0 // indirect
	github.com/StackExchange/wmi v1.2.1 // indirect
	github.com/ThomasRooney/gexpect v0.0.0-20161231170123-5482f0350944 // indirect
	github.com/TuyaInc/pulsar-client-go v0.0.0-20201113072945-941bdb3e51a3 // indirect
	github.com/UNO-SOFT/knownpb v0.1.0 // indirect
	github.com/UNO-SOFT/zlog v0.8.3 // indirect
	github.com/Venafi/vcert/v4 v4.24.1-0.20230703183014-69f417ae176d // indirect
	github.com/VictoriaMetrics/fastcache v1.12.2 // indirect
	github.com/VictoriaMetrics/metrics v1.35.1 // indirect
	github.com/VividCortex/ewma v1.2.0 // indirect
	github.com/VividCortex/gohistogram v1.0.0 // indirect
	github.com/Yiling-J/theine-go v0.6.1 // indirect
	github.com/abbot/go-http-auth v0.4.1-0.20220112235402-e1cee1c72f2f // indirect
	github.com/acarl005/stripansi v0.0.0-20180116102854-5a71ef0e047d // indirect
	github.com/aclements/go-moremath v0.0.0-20241023150245-c8bbc672ef66 // indirect
	github.com/actgardner/gogen-avro/v10 v10.2.1 // indirect
	github.com/aead/serpent v0.0.0-20160714141033-fba169763ea6 // indirect
	github.com/afex/hystrix-go v0.0.0-20180502004556-fa1af6a1f4f5 // indirect
	github.com/agext/levenshtein v1.2.3 // indirect
	github.com/agl/ed25519 v0.0.0-20200225211852-fd4d107ace12 // indirect
	github.com/airbusgeo/cogger v0.0.7 // indirect
	github.com/airbusgeo/errs v0.0.3 // indirect
	github.com/ajg/form v1.5.1 // indirect
	github.com/ajstarks/deck v0.0.0-20200831202436-30c9fc6549a9 // indirect
	github.com/ajstarks/deck/generate v0.0.0-20210309230005-c3f852c02e19 // indirect
	github.com/ajstarks/svgo v0.0.0-20211024235047-1546f124cd8b // indirect
	github.com/akamai/AkamaiOPEN-edgegrid-golang v1.2.1 // indirect
	github.com/akutz/gosync v0.1.0 // indirect
	github.com/akutz/memconn v0.1.0 // indirect
	github.com/alangpierce/go-forceexport v0.0.0-20160317203124-8f1d6941cd75 // indirect
	github.com/alcortesm/tgz v0.0.0-20161220082320-9c5fe88206d7 // indirect
	github.com/alecthomas/assert/v2 v2.11.0 // indirect
	github.com/alecthomas/chroma v0.10.0 // indirect
	github.com/alecthomas/chroma/v2 v2.14.0 // indirect
	github.com/alecthomas/go-thrift v0.0.0-20220915213326-b383ff0e9ca1 // indirect
	github.com/alecthomas/kingpin v2.2.6+incompatible // indirect
	github.com/alecthomas/kingpin/v2 v2.4.0 // indirect
	github.com/alecthomas/kong v1.12.1 // indirect
	github.com/alecthomas/repr v0.4.0 // indirect
	github.com/alecthomas/units v0.0.0-20240927000941-0f3dac36c52b // indirect
	github.com/aler9/gortsplib v0.0.0-20211126155859-1876546d0542 // indirect
	github.com/aler9/writerseeker v1.1.0 // indirect
	github.com/alessio/shellescape v1.4.1 // indirect
	github.com/alexbrainman/sspi v0.0.0-20250919150558-7d374ff0d59e // indirect
	github.com/alicebob/gopher-json v0.0.0-20200520072559-a9ecdc9d1d3a // indirect
	github.com/aliyun/alibaba-cloud-sdk-go v1.61.1699 // indirect
	github.com/aliyun/aliyun-oss-go-sdk v3.0.2+incompatible // indirect
	github.com/allegro/bigcache v1.2.1 // indirect
	github.com/anatol/devmapper.go v0.0.0-20211210164347-f67e20c4e7f7 // indirect
	github.com/anatol/vmtest v0.0.0-20220413190228-7a42f1f6d7b8 // indirect
	github.com/anchore/go-lzo v0.1.0 // indirect
	github.com/anchore/go-struct-converter v0.0.0-20230627203149-c72ef8859ca9 // indirect
	github.com/andres-erbsen/clock v0.0.0-20160526145045-9e14626cd129 // indirect
	github.com/andreyvit/diff v0.0.0-20170406064948-c7f18ee00883 // indirect
	github.com/andybalholm/crlf v0.0.0-20171020200849-670099aa064f // indirect
	github.com/anmitsu/go-shlex v0.0.0-20200514113438-38f4b401e2be // indirect
	github.com/antlr/antlr4 v4.11.1+incompatible // indirect
	github.com/antlr/antlr4/runtime/Go/antlr v1.4.10 // indirect
	github.com/antonmedv/expr v1.15.5 // indirect
	github.com/anuraaga/go-modsecurity v0.0.0-20220824035035-b9a4099778df // indirect
	github.com/aokoli/goutils v1.0.1 // indirect
	github.com/apache/arrow/go/arrow v0.0.0-20211112161151-bc219186db40 // indirect
	github.com/apache/arrow/go/v12 v12.0.1 // indirect
	github.com/apache/arrow/go/v14 v14.0.2 // indirect
	github.com/apache/arrow/go/v15 v15.0.2 // indirect
	github.com/apapsch/go-jsonmerge/v2 v2.0.0 // indirect
	github.com/apcera/gssapi v0.0.0-20161010215902-5fb4217df13b // indirect
	github.com/apcera/termtables v0.0.0-20170405184538-bcbc5dc54055 // indirect
	github.com/apex/log v1.9.0 // indirect
	github.com/apex/logs v1.1.0 // indirect
	github.com/aphistic/golf v0.0.0-20180712155816-02c07f170c5a // indirect
	github.com/aphistic/sweet v0.3.0 // indirect
	github.com/apparentlymart/go-dump v0.0.0-20190214190832-042adf3cf4a0 // indirect
	github.com/apparentlymart/go-textseg v1.0.0 // indirect
	github.com/apparentlymart/go-textseg/v12 v12.0.0 // indirect
	github.com/apparentlymart/go-textseg/v13 v13.0.0 // indirect
	github.com/apparentlymart/go-textseg/v15 v15.0.0 // indirect
	github.com/appleboy/gofight/v2 v2.1.2 // indirect
	github.com/aquasecurity/libbpfgo v0.1.1 // indirect
	github.com/arbovm/levenshtein v0.0.0-20160628152529-48b4e1c0c4d0 // indirect
	github.com/aristanetworks/gomap v0.0.0-20230726210543-f4e41046dced // indirect
	github.com/armon/circbuf v0.0.0-20190214190532-5111143e8da2 // indirect
	github.com/armon/consul-api v0.0.0-20180202201655-eb2c6b5be1b6 // indirect
	github.com/armon/go-socks5 v0.0.0-20160902184237-e75332964ef5 // indirect
	github.com/aryann/difflib v0.0.0-20210328193216-ff5ff6dc229b // indirect
	github.com/asticode/go-astikit v0.30.0 // indirect
	github.com/aws/aws-lambda-go v1.55.1 // indirect
	github.com/aws/aws-sdk-go-v2/feature/dynamodb/attributevalue v1.20.35 // indirect
	github.com/aws/aws-sdk-go-v2/feature/dynamodb/expression v1.8.35 // indirect
	github.com/aws/aws-sdk-go-v2/feature/rds/auth v1.6.20 // indirect
	github.com/aws/aws-sdk-go-v2/feature/s3/transfermanager v0.2.3 // indirect
	github.com/aws/aws-sdk-go-v2/internal/configsources v1.5.3 // indirect
	github.com/aws/aws-sdk-go-v2/internal/endpoints/v2 v2.8.3 // indirect
	github.com/aws/aws-sdk-go-v2/internal/ini v1.8.4 // indirect
	github.com/aws/aws-sdk-go-v2/internal/v4a v1.4.26 // indirect
	github.com/aws/aws-sdk-go-v2/service/appconfig v1.4.2 // indirect
	github.com/aws/aws-sdk-go-v2/service/cloudwatch v1.19.0 // indirect
	github.com/aws/aws-sdk-go-v2/service/cloudwatchlogs v1.24.0 // indirect
	github.com/aws/aws-sdk-go-v2/service/dynamodb v1.57.1 // indirect
	github.com/aws/aws-sdk-go-v2/service/dynamodbstreams v1.32.13 // indirect
	github.com/aws/aws-sdk-go-v2/service/ecrpublic v1.13.4 // indirect
	github.com/aws/aws-sdk-go-v2/service/ecs v1.70.0 // indirect
	github.com/aws/aws-sdk-go-v2/service/eventbridge v1.20.4 // indirect
	github.com/aws/aws-sdk-go-v2/service/glue v1.137.0 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/accept-encoding v1.13.10 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/checksum v1.11.3 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/endpoint-discovery v1.11.21 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/presigned-url v1.14.3 // indirect
	github.com/aws/aws-sdk-go-v2/service/internal/s3shared v1.19.25 // indirect
	github.com/aws/aws-sdk-go-v2/service/kinesis v1.18.4 // indirect
	github.com/aws/aws-sdk-go-v2/service/lightsail v1.50.10 // indirect
	github.com/aws/aws-sdk-go-v2/service/sfn v1.19.4 // indirect
	github.com/aws/aws-sdk-go-v2/service/signin v1.1.1 // indirect
	github.com/aws/aws-sdk-go-v2/service/sns v1.39.15 // indirect
	github.com/awsdocs/aws-doc-sdk-examples/gov2/testtools v0.0.0-20250407191926-092f3e54b837 // indirect
	github.com/aybabtme/rgbterm v0.0.0-20170906152045-cc83f3b3ce59 // indirect
	github.com/aymanbagabas/go-osc52/v2 v2.0.1 // indirect
	github.com/aymanbagabas/go-udiff v0.4.1 // indirect
	github.com/bahlo/generic-list-go v0.2.0 // indirect
	github.com/baiyubin/aliyun-sts-go-sdk v0.0.0-20180326062324-cfa1a18b161f // indirect
	github.com/barkimedes/go-deepcopy v0.0.0-20220514131651-17c30cfc62df // indirect
	github.com/bazelbuild/buildtools v0.0.0-20250826111327-4006b543a694 // indirect
	github.com/bboreham/go-loser v0.0.0-20230920113527-fcc2c21820a3 // indirect
	github.com/bdandy/go-errors v1.2.2 // indirect
	github.com/bdandy/go-socks4 v1.2.3 // indirect
	github.com/beanstalkd/go-beanstalk v0.1.0 // indirect
	github.com/beltran/gohive v1.8.1 // indirect
	github.com/beltran/gosasl v1.0.0 // indirect
	github.com/beltran/gssapi v0.0.0-20200324152954-d86554db4bab // indirect
	github.com/benbjohnson/clock v1.3.5 // indirect
	github.com/benbjohnson/immutable v0.4.3 // indirect
	github.com/beorn7/perks v1.0.1 // indirect
	github.com/bgentry/go-netrc v0.0.0-20140422174119-9fd32a8b3d3d // indirect
	github.com/bgentry/speakeasy v0.1.0 // indirect
	github.com/bitfield/gotestdox v0.2.2 // indirect
	github.com/bitly/go-hostpool v0.1.0 // indirect
	github.com/bitly/go-simplejson v0.5.0 // indirect
	github.com/bkaradzic/go-lz4 v1.0.0 // indirect
	github.com/bketelsen/crypt v0.0.5 // indirect
	github.com/blakesmith/ar v0.0.0-20190502131153-809d4375e1fb // indirect
	github.com/blang/semver v3.5.1+incompatible // indirect
	github.com/bmizerany/assert v0.0.0-20160611221934-b7ed37b82869 // indirect
	github.com/bmizerany/pat v0.0.0-20210406213842-e4b6760bdd6f // indirect
	github.com/bmizerany/perks v0.0.0-20141205001514-d9a9656a3a4b // indirect
	github.com/bogdanfinn/quic-go-utls v1.0.9-utls // indirect
	github.com/bogdanfinn/utls v1.7.7-barnius // indirect
	github.com/bogdanfinn/websocket v1.5.5-barnius // indirect
	github.com/boltdb/bolt v1.3.1 // indirect
	github.com/bombsimon/wsl v1.2.8 // indirect
	github.com/bombsimon/wsl/v3 v3.4.0 // indirect
	github.com/bshuster-repo/logrus-logstash-hook v1.0.2 // indirect
	github.com/bsm/ginkgo/v2 v2.12.0 // indirect
	github.com/bsm/gomega v1.27.10 // indirect
	github.com/bsm/sarama-cluster v2.1.15+incompatible // indirect
	github.com/bsphere/le_go v0.0.0-20200109081728-fc06dab2caa8 // indirect
	github.com/bufbuild/protoyaml-go v0.1.9 // indirect
	github.com/bugsnag/bugsnag-go v1.0.5-0.20150529004307-13fd6b8acda0 // indirect
	github.com/bugsnag/osext v0.0.0-20130617224835-0dd3f918b21b // indirect
	github.com/bugsnag/panicwrap v1.3.4 // indirect
	github.com/bytecodealliance/wasmtime-go/v3 v3.0.2 // indirect
	github.com/bytedance/gopkg v0.1.3 // indirect
	github.com/caarlos0/ctrlc v1.2.0 // indirect
	github.com/cactus/go-statsd-client v3.2.1+incompatible // indirect
	github.com/cactus/go-statsd-client/statsd v0.0.0-20200423205355-cb0885a1018c // indirect
	github.com/cactus/go-statsd-client/v4 v4.0.0 // indirect
	github.com/cactus/go-statsd-client/v5 v5.1.0 // indirect
	github.com/caddyserver/caddy v1.0.5 // indirect
	github.com/caio/go-tdigest v3.1.0+incompatible // indirect
	github.com/campoy/embedmd v1.0.0 // indirect
	github.com/campoy/unique v0.0.0-20180121183637-88950e537e7e // indirect
	github.com/cavaliercoder/go-cpio v0.0.0-20180626203310-925f9528c45e // indirect
	github.com/cavaliergopher/cpio v1.0.1 // indirect
	github.com/cch123/elasticsql v1.0.1 // indirect
	github.com/cenkalti/backoff v2.2.1+incompatible // indirect
	github.com/cenkalti/backoff/v3 v3.2.2 // indirect
	github.com/cenkalti/backoff/v5 v5.0.3 // indirect
	github.com/census-instrumentation/opencensus-proto v0.4.1 // indirect
	github.com/certifi/gocertifi v0.0.0-20210507211836-431795d63e8d // indirect
	github.com/cespare/mph v0.1.0 // indirect
	github.com/chai2010/gettext-go v1.0.2 // indirect
	github.com/chappjc/logrus-prefix v0.0.0-20180227015900-3a1d64819adb // indirect
	github.com/charmbracelet/colorprofile v0.4.3 // indirect
	github.com/charmbracelet/harmonica v0.2.0 // indirect
	github.com/charmbracelet/ultraviolet v0.0.0-20260416155717-489999b90468 // indirect
	github.com/charmbracelet/x/ansi v0.11.7 // indirect
	github.com/charmbracelet/x/cellbuf v0.0.15 // indirect
	github.com/charmbracelet/x/exp/charmtone v0.0.0-20250603201427-c31516f43444 // indirect
	github.com/charmbracelet/x/exp/golden v0.0.0-20250806222409-83e3a29d542f // indirect
	github.com/charmbracelet/x/exp/slice v0.0.0-20250327172914-2fdc97757edf // indirect
	github.com/charmbracelet/x/input v0.1.1 // indirect
	github.com/charmbracelet/x/term v0.2.2 // indirect
	github.com/charmbracelet/x/termios v0.1.1 // indirect
	github.com/charmbracelet/x/windows v0.2.2 // indirect
	github.com/checkpoint-restore/checkpointctl v1.4.0 // indirect
	github.com/checkpoint-restore/go-criu/v5 v5.3.0 // indirect
	github.com/checkpoint-restore/go-criu/v7 v7.2.0 // indirect
	github.com/cheekybits/genny v1.0.0 // indirect
	github.com/cheekybits/is v0.0.0-20150225183255-68e9c0620927 // indirect
	github.com/cheggaaa/pb v1.0.29 // indirect
	github.com/chenzhuoyu/base64x v0.0.0-20230717121745-296ad89f973d // indirect
	github.com/chenzhuoyu/iasm v0.9.1 // indirect
	github.com/chzyer/logex v1.2.1 // indirect
	github.com/chzyer/test v1.0.0 // indirect
	github.com/circonus-labs/circonus-gometrics v2.3.1+incompatible // indirect
	github.com/circonus-labs/circonusllhist v0.1.3 // indirect
	github.com/clbanning/mxj v1.8.4 // indirect
	github.com/clbanning/x2j v0.0.0-20191024224557-825249438eec // indirect
	github.com/client9/misspell v0.3.4 // indirect
	github.com/clipperhouse/displaywidth v0.11.0 // indirect
	github.com/clipperhouse/stringish v0.1.1 // indirect
	github.com/clipperhouse/uax29/v2 v2.7.0 // indirect
	github.com/cloudflare/ahocorasick v0.0.0-20240916140611-054963ec9396 // indirect
	github.com/cloudflare/cfssl v1.6.4 // indirect
	github.com/cloudflare/circl v1.6.3 // indirect
	github.com/cloudflare/golz4 v0.0.0-20150217214814-ef862a3cdc58 // indirect
	github.com/cloudwego/base64x v0.1.6 // indirect
	github.com/cloudwego/iasm v0.2.0 // indirect
	github.com/cncf/udpa/go v0.0.0-20220112060539-c52dc94e7fbe // indirect
	github.com/cockroachdb/apd v1.1.0 // indirect
	github.com/cockroachdb/apd/v2 v2.0.2 // indirect
	github.com/cockroachdb/apd/v3 v3.2.1 // indirect
	github.com/cockroachdb/cockroach-go/v2 v2.3.3 // indirect
	github.com/cockroachdb/datadriven v1.0.2 // indirect
	github.com/cockroachdb/errors v1.9.1 // indirect
	github.com/cockroachdb/logtags v0.0.0-20211118104740-dabe8e521a4f // indirect
	github.com/cockroachdb/redact v1.1.3 // indirect
	github.com/codahale/hdrhistogram v0.0.0-20161010025455-3a0bb77429bd // indirect
	github.com/codahale/rfc6979 v0.0.0-20141003034818-6a90f24967eb // indirect
	github.com/codegangsta/inject v0.0.0-20150114235600-33e0aa1cb7c0 // indirect
	github.com/colinmarc/hdfs/v2 v2.3.0 // indirect
	github.com/compose-spec/compose-go/v2 v2.9.0 // indirect
	github.com/containerd/accelerated-container-image v1.3.0 // indirect
	github.com/containerd/aufs v1.0.0 // indirect
	github.com/containerd/btrfs/v2 v2.0.0 // indirect
	github.com/containerd/cgroups v1.1.0 // indirect
	github.com/containerd/console v1.0.5 // indirect
	github.com/containerd/containerd/api v1.10.0 // indirect
	github.com/containerd/fifo v1.1.0 // indirect
	github.com/containerd/fuse-overlayfs-snapshotter/v2 v2.1.7 // indirect
	github.com/containerd/go-runc v1.1.0 // indirect
	github.com/containerd/imgcrypt v1.1.9 // indirect
	github.com/containerd/imgcrypt/v2 v2.0.2 // indirect
	github.com/containerd/log v0.1.0 // indirect
	github.com/containerd/nri v0.10.0 // indirect
	github.com/containerd/nydus-snapshotter v0.15.10 // indirect
	github.com/containerd/otelttrpc v0.1.0 // indirect
	github.com/containerd/platforms v1.0.0-rc.2 // indirect
	github.com/containerd/plugin v1.1.0 // indirect
	github.com/containerd/stargz-snapshotter v0.16.3 // indirect
	github.com/containerd/stargz-snapshotter/estargz v0.16.3 // indirect
	github.com/containerd/ttrpc v1.2.7 // indirect
	github.com/containerd/typeurl v1.0.2 // indirect
	github.com/containerd/typeurl/v2 v2.2.3 // indirect
	github.com/containerd/zfs v1.1.0 // indirect
	github.com/containerd/zfs/v2 v2.0.0 // indirect
	github.com/containers/ocicrypt v1.2.1 // indirect
	github.com/coocood/freecache v1.2.4 // indirect
	github.com/corazawaf/libinjection-go v0.2.1 // indirect
	github.com/corbym/gocrest v1.0.5 // indirect
	github.com/coredns/federation v0.0.0-20190827145442-019e06919f0c // indirect
	github.com/coreos/bbolt v1.3.3 // indirect
	github.com/coreos/go-etcd v2.0.0+incompatible // indirect
	github.com/coreos/go-oidc v2.5.0+incompatible // indirect
	github.com/coreos/go-semver v0.3.1 // indirect
	github.com/coreos/license-bill-of-materials v0.0.0-20190913234955-13baff47494e // indirect
	github.com/coreos/pkg v0.0.0-20220810130054-c7d1c02cb6cf // indirect
	github.com/corona10/goimagehash v1.1.0 // indirect
	github.com/corpix/uarand v0.2.0 // indirect
	github.com/cosiner/argv v0.1.0 // indirect
	github.com/couchbaselabs/go-slab v0.0.0-20241217020741-c259ef9754f3 // indirect
	github.com/cppforlife/cobrautil v0.0.0-20200514214827-bb86e6965d72 // indirect
	github.com/cppforlife/go-cli-ui v0.0.0-20200505234325-512793797f05 // indirect
	github.com/cpu/goacmedns v0.1.1 // indirect
	github.com/cpuguy83/dockercfg v0.3.2 // indirect
	github.com/cpuguy83/go-md2man v1.0.10 // indirect
	github.com/cpuguy83/go-md2man/v2 v2.0.7 // indirect
	github.com/creasty/defaults v1.8.0 // indirect
	github.com/cristalhq/acmd v0.11.1 // indirect
	github.com/crossdock/crossdock-go v0.0.0-20160816171116-049aabb0122b // indirect
	github.com/cubicdaiya/gonp v1.0.4 // indirect
	github.com/cucumber/gherkin/go/v28 v28.0.0 // indirect
	github.com/cucumber/gherkin/go/v42 v42.0.0 // indirect
	github.com/cucumber/messages/go/v24 v24.1.0 // indirect
	github.com/cucumber/messages/go/v34 v34.2.0 // indirect
	github.com/cyberdelia/templates v1.0.0 // indirect
	github.com/cyphar/filepath-securejoin v0.6.1 // indirect
	github.com/cznic/mathutil v0.0.0-20181122101859-297441e03548 // indirect
	github.com/d2g/dhcp4 v0.0.0-20170904100407-a1d1b6c41b1c // indirect
	github.com/d2g/dhcp4client v1.0.0 // indirect
	github.com/d2g/dhcp4server v0.0.0-20181031114812-7d4a0a7f59a5 // indirect
	github.com/d2g/hardwareaddr v0.0.0-20190221164911-e7d9fbe030e4 // indirect
	github.com/danieljoos/wincred v1.2.2 // indirect
	github.com/dave/gopackages v0.0.0-20170318123100-46e7023ec56e // indirect
	github.com/dave/kerr v0.0.0-20170318121727-bc25dd6abe8e // indirect
	github.com/dave/ktest v1.1.3 // indirect
	github.com/dave/rebecca v0.9.2 // indirect
	github.com/davecgh/go-xdr v0.0.0-20161123171359-e6a2ba005892 // indirect
	github.com/davidmz/go-pageant v1.0.2 // indirect
	github.com/deckarep/golang-set/v2 v2.6.0 // indirect
	github.com/decker502/dnspod-go v0.2.0 // indirect
	github.com/decred/dcrd/crypto/blake256 v1.1.0 // indirect
	github.com/deitch/magic v0.0.0-20240306090643-c67ab88f10cb // indirect
	github.com/dennwc/varint v1.0.0 // indirect
	github.com/denverdino/aliyungo v0.0.0-20190125010748-a747050bb1ba // indirect
	github.com/derekparker/trie v0.0.0-20230829180723-39f4de51ef7d // indirect
	github.com/derekparker/trie/v3 v3.2.0 // indirect
	github.com/desertbit/timer v1.0.1 // indirect
	github.com/devigned/tab v0.1.1 // indirect
	github.com/dghubble/trie v0.1.0 // indirect
	github.com/dgraph-io/badger v1.6.2 // indirect
	github.com/dgraph-io/badger/v2 v2.2007.4 // indirect
	github.com/dgraph-io/badger/v3 v3.2103.5 // indirect
	github.com/dgraph-io/badger/v4 v4.8.0 // indirect
	github.com/dgryski/go-arc v0.0.0-20140801090323-c30fb6c418f7 // indirect
	github.com/dgryski/go-binpack v0.0.0-20170513111000-dad7c8cfe8fb // indirect
	github.com/dgryski/go-bitstream v0.0.0-20180413035011-3522498ce2c8 // indirect
	github.com/dgryski/go-bloomf v0.0.0-20220209175004-758619da47c2 // indirect
	github.com/dgryski/go-clockpro v0.0.0-20140817124034-edc6d3eeb96e // indirect
	github.com/dgryski/go-ddmin v0.0.0-20210904190556-96a6d69f1034 // indirect
	github.com/dgryski/go-entropy v0.0.0-20150407175337-ca5bf4326cba // indirect
	github.com/dgryski/go-gk v0.0.0-20200319235926-a69029f61654 // indirect
	github.com/dgryski/go-jump v0.0.0-20211018200510-ba001c3ffce0 // indirect
	github.com/dgryski/go-ketama v0.0.0-20200414202721-8c956565334c // indirect
	github.com/dgryski/go-kll v0.0.0-20160812232533-adb43233be97 // indirect
	github.com/dgryski/go-linebreak v0.0.0-20180812204043-d8f37254e7d3 // indirect
	github.com/dgryski/go-linlog v0.0.0-20211015210535-87314c522abf // indirect
	github.com/dgryski/go-maglev v0.0.0-20200611225407-8961b9b1b8e6 // indirect
	github.com/dgryski/go-marvin32 v0.0.0-20240117220238-0d39e8c5a8a9 // indirect
	github.com/dgryski/go-metro v0.0.0-20250106013310-edb8663e5e33 // indirect
	github.com/dgryski/go-mpchash v0.0.0-20200819201138-7382f34c4cd1 // indirect
	github.com/dgryski/go-mph v0.0.0-20211217222804-81a8625fb7ed // indirect
	github.com/dgryski/go-onlinestats v0.0.0-20170612111826-1c7d19468768 // indirect
	github.com/dgryski/go-pcgr v0.0.0-20211101192959-4b34ab9ccb8c // indirect
	github.com/dgryski/go-rendezvous v0.0.0-20200823014737-9f7001d12a5f // indirect
	github.com/dgryski/go-s4lru v0.0.0-20150401095600-fd9b33c61bfe // indirect
	github.com/dgryski/go-shardedkv v0.0.0-20201105204302-dca5b6c7ae7e // indirect
	github.com/dgryski/go-sip13 v0.0.0-20200911182023-62edffca9245 // indirect
	github.com/dgryski/go-spooky v0.0.0-20170606183049-ed3d087f40e2 // indirect
	github.com/dgryski/go-tinylfu v0.1.0 // indirect
	github.com/dgryski/go-trigram v0.0.0-20160407183937-79ec494e1ad0 // indirect
	github.com/dgryski/trifles v0.0.0-20230903005119-f50d829f2e54 // indirect
	github.com/di-wu/parser v0.3.0 // indirect
	github.com/di-wu/xsd-datetime v1.0.0 // indirect
	github.com/digitalocean/godo v1.171.0 // indirect
	github.com/dimchansky/utfbom v1.1.1 // indirect
	github.com/diskfs/go-diskfs v1.7.0 // indirect
	github.com/distribution/reference v0.6.0 // indirect
	github.com/djherbis/atime v1.1.0 // indirect
	github.com/djherbis/times v1.6.0 // indirect
	github.com/dlclark/regexp2cg v0.2.0 // indirect
	github.com/dnephin/pflag v1.0.7 // indirect
	github.com/dnsimple/dnsimple-go v1.0.0 // indirect
	github.com/docker/buildx v0.29.1 // indirect
	github.com/docker/cli v28.5.1+incompatible // indirect
	github.com/docker/cli-docs-tool v0.10.0 // indirect
	github.com/docker/compose/v2 v2.40.2 // indirect
	github.com/docker/docker-credential-helpers v0.9.3 // indirect
	github.com/docker/go v1.5.1-1.0.20160303222718-d30aec9fd63c // indirect
	github.com/docker/go-events v0.0.0-20190806004212-e31b211e4f1c // indirect
	github.com/docker/go-units v0.5.0 // indirect
	github.com/docker/libkv v0.2.1 // indirect
	github.com/docker/libtrust v0.0.0-20160708172513-aabc10ec26b7 // indirect
	github.com/docker/spdystream v0.0.0-20181023171402-6480d4af844c // indirect
	github.com/docopt/docopt-go v0.0.0-20180111231733-ee0de3bc6815 // indirect
	github.com/dolthub/maphash v0.0.0-20221220182448-74e1e1ea1577 // indirect
	github.com/dop251/goja_nodejs v0.0.0-20211022123610-8dd9abb0616d // indirect
	github.com/dprotaso/go-yit v0.0.0-20220510233725-9ba8df137936 // indirect
	github.com/dropbox/dropbox-sdk-go-unofficial v5.6.0+incompatible // indirect
	github.com/dsoprea/go-exfat v0.0.0-20190906070738-5e932fbdb589 // indirect
	github.com/dsoprea/go-logging v0.0.0-20200710184922-b02d349568dd // indirect
	github.com/dunglas/httpsfv v1.1.1 // indirect
	github.com/dustin/go-nma v0.0.0-20140531070111-73c9989a8efc // indirect
	github.com/dustin/httputil v0.0.0-20231015075826-29cd04646b69 // indirect
	github.com/dvyukov/go-fuzz v0.0.0-20240924070022-e577bee5275c // indirect
	github.com/eapache/channels v1.1.0 // indirect
	github.com/eapache/go-resiliency v1.6.0 // indirect
	github.com/eapache/go-xerial-snappy v0.0.0-20230731223053-c322873962e3 // indirect
	github.com/eapache/queue v1.1.0 // indirect
	github.com/ebitengine/purego v0.10.0 // indirect
	github.com/ebml-go/ebml v0.0.0-20160925193348-ca8851a10894 // indirect
	github.com/edsrzf/mmap-go v1.2.0 // indirect
	github.com/eiannone/keyboard v0.0.0-20220611211555-0d226195f203 // indirect
	github.com/eknkc/amber v0.0.0-20171010120322-cdade1c07385 // indirect
	github.com/elastic/lunes v0.2.0 // indirect
	github.com/elazarl/goproxy v1.7.2 // indirect
	github.com/elazarl/goproxy/ext v0.0.0-20220901064549-fbd10ff4f5a1 // indirect
	github.com/eliben/go-sentencepiece v0.6.0 // indirect
	github.com/elliotwutingfeng/asciiset v0.0.0-20230602022725-51bbb787efab // indirect
	github.com/emersion/go-message v0.16.0 // indirect
	github.com/emersion/go-sasl v0.0.0-20241020182733-b788ff22d5a6 // indirect
	github.com/emersion/go-textwrapper v0.0.0-20200911093747-65d896831594 // indirect
	github.com/emicklei/go-restful v2.16.0+incompatible // indirect
	github.com/emicklei/go-restful-swagger12 v0.0.0-20201014110547-68ccff494617 // indirect
	github.com/emicklei/proto v1.14.0 // indirect
	github.com/emirpasic/gods v1.18.1 // indirect
	github.com/envoyproxy/protoc-gen-validate v1.3.3 // indirect
	github.com/erikgeiser/coninput v0.0.0-20211004153227-1c3628e74d0f // indirect
	github.com/erikvarga/go-rpmdb v0.0.0-20250523120114-a15a62cd4593 // indirect
	github.com/etcd-io/bbolt v1.3.3 // indirect
	github.com/etcd-io/etcd v3.3.25+incompatible // indirect
	github.com/ettle/strcase v0.2.0 // indirect
	github.com/exoscale/egoscale v0.84.3 // indirect
	github.com/exponent-io/jsonpath v0.0.0-20210407135951-1de76d718b3f // indirect
	github.com/facebookgo/clock v0.0.0-20150410010913-600d898af40a // indirect
	github.com/facebookgo/stackerr v0.0.0-20150612192056-c2fcf88613f4 // indirect
	github.com/facette/natsort v0.0.0-20181210072756-2cd4dd1e2dcb // indirect
	github.com/fanliao/go-promise v0.0.0-20141029170127-1890db352a72 // indirect
	github.com/farsightsec/golang-framestream v0.3.0 // indirect
	github.com/fasthttp-contrib/websocket v0.0.0-20160511215533-1f3b11f56072 // indirect
	github.com/fasthttp/websocket v1.5.1-rc.1 // indirect
	github.com/fatih/camelcase v1.0.0 // indirect
	github.com/fatih/structs v1.1.0 // indirect
	github.com/fatih/structtag v1.2.0 // indirect
	github.com/fclairamb/afero-dropbox v0.1.0 // indirect
	github.com/fclairamb/afero-gdrive v0.3.0 // indirect
	github.com/fclairamb/afero-s3 v0.3.1 // indirect
	github.com/fclairamb/afero-snd v0.1.0 // indirect
	github.com/fclairamb/ftpserverlib v0.27.1 // indirect
	github.com/felixge/httpsnoop v1.1.0 // indirect
	github.com/flopp/go-findfont v0.1.0 // indirect
	github.com/flosch/pongo2 v0.0.0-20200913210552-0d938eb266f3 // indirect
	github.com/flowstack/go-jsonschema v0.1.1 // indirect
	github.com/fluent/fluent-logger-golang v1.9.0 // indirect
	github.com/flynn/go-shlex v0.0.0-20150515145356-3f9db97f8568 // indirect
	github.com/form3tech-oss/jwt-go v3.2.5+incompatible // indirect
	github.com/fortytw2/leaktest v1.3.0 // indirect
	github.com/foxboron/go-tpm-keyfiles v0.0.0-20251226215517-609e4778396f // indirect
	github.com/foxcpp/go-mockdns v1.1.0 // indirect
	github.com/francoispqt/gojay v1.2.13 // indirect
	github.com/franela/goblin v0.0.0-20211003143422-0a4f594942bf // indirect
	github.com/franela/goreq v0.0.0-20171204163338-bcd34c9993f8 // indirect
	github.com/frankban/quicktest v1.14.6 // indirect
	github.com/frederic-arr/rpsl-go v0.3.2 // indirect
	github.com/fsnotify/fsevents v0.2.0 // indirect
	github.com/fvbommel/sortorder v1.1.0 // indirect
	github.com/gavv/httpexpect v2.0.0+incompatible // indirect
	github.com/gdamore/encoding v1.0.1 // indirect
	github.com/gertd/go-pluralize v0.2.1 // indirect
	github.com/gin-contrib/cors v1.7.2 // indirect
	github.com/gin-contrib/sse v1.1.0 // indirect
	github.com/gkampitakis/ciinfo v0.3.2 // indirect
	github.com/gkampitakis/go-diff v1.3.2 // indirect
	github.com/gkampitakis/go-snaps v0.5.15 // indirect
	github.com/globalsign/mgo v0.0.0-20181015135952-eeefdecb41b8 // indirect
	github.com/glycerine/go-unsnap-stream v0.1.0 // indirect
	github.com/go-acme/lego/v3 v3.9.0 // indirect
	github.com/go-asn1-ber/asn1-ber v1.5.8-0.20250403174932-29230038a667 // indirect
	github.com/go-check/check v0.0.0-20180628173108-788fd7840127 // indirect
	github.com/go-chi/chi v4.1.2+incompatible // indirect
	github.com/go-delve/liner v1.2.3-0.20231231155935-4726ab1d7f62 // indirect
	github.com/go-errors/errors v1.4.2 // indirect
	github.com/go-faker/faker/v4 v4.6.0 // indirect
	github.com/go-faster/sdk v0.34.0 // indirect
	github.com/go-faster/xor v1.0.0 // indirect
	github.com/go-faster/yaml v0.4.6 // indirect
	github.com/go-fed/httpsig v1.1.0 // indirect
	github.com/go-fonts/dejavu v0.3.2 // indirect
	github.com/go-fonts/latin-modern v0.3.2 // indirect
	github.com/go-fonts/liberation v0.3.2 // indirect
	github.com/go-fonts/stix v0.2.2 // indirect
	github.com/go-git/gcfg v1.5.1-0.20230307220236-3a3c6141e376 // indirect
	github.com/go-git/go-git-fixtures/v4 v4.3.2-0.20231010084843-55a94097c399 // indirect
	github.com/go-gl/glfw v0.0.0-20190409004039-e6da0acd62b1 // indirect
	github.com/go-gl/glfw/v3.3/glfw v0.0.0-20231223183121-56fa3ac82ce7 // indirect
	github.com/go-gorp/gorp/v3 v3.1.0 // indirect
	github.com/go-gost/core v0.6.1 // indirect
	github.com/go-gost/go-shadowsocks2 v0.1.4 // indirect
	github.com/go-gost/gosocks4 v0.1.0 // indirect
	github.com/go-gost/gosocks5 v0.5.0 // indirect
	github.com/go-gost/plugin v0.8.1 // indirect
	github.com/go-gost/quic-dissector v0.1.0 // indirect
	github.com/go-gost/relay v0.7.0 // indirect
	github.com/go-gost/tls-dissector v0.3.1 // indirect
	github.com/go-gost/x v0.28.1 // indirect
	github.com/go-ini/ini v1.67.0 // indirect
	github.com/go-jose/go-jose/v3 v3.0.5 // indirect
	github.com/go-jose/go-jose/v4 v4.1.4 // indirect
	github.com/go-kit/kit v0.13.0 // indirect
	github.com/go-kit/log v0.2.1 // indirect
	github.com/go-latex/latex v0.0.0-20231108140139-5c1ce85aa4ea // indirect
	github.com/go-ldap/ldap v3.0.2+incompatible // indirect
	github.com/go-logfmt/logfmt v0.6.0 // indirect
	github.com/go-logr/stdr v1.2.2 // indirect
	github.com/go-logr/zerologr v1.2.3 // indirect
	github.com/go-mail/mail v2.3.1+incompatible // indirect
	github.com/go-martini/martini v0.0.0-20170121215854-22fa46961aab // indirect
	github.com/go-openapi/testify/enable/yaml/v2 v2.6.1 // indirect
	github.com/go-openapi/testify/v2 v2.6.1 // indirect
	github.com/go-piv/piv-go v1.11.0 // indirect
	github.com/go-playground/assert/v2 v2.2.0 // indirect
	github.com/go-playground/locales v0.14.1 // indirect
	github.com/go-playground/universal-translator v0.18.1 // indirect
	github.com/go-quicktest/qt v1.102.0 // indirect
	github.com/go-restruct/restruct v1.2.0-alpha // indirect
	github.com/go-shiori/dom v0.0.0-20210627111528-4e4722cd0d65 // indirect
	github.com/go-sourcemap/sourcemap v2.1.4+incompatible // indirect
	github.com/go-stack/stack v1.8.1 // indirect
	github.com/go-swagger/scan-repo-boundary v0.0.0-20180623220736-973b3573c013 // indirect
	github.com/go-task/slim-sprig v2.20.0+incompatible // indirect
	github.com/go-task/slim-sprig/v3 v3.0.0 // indirect
	github.com/go-test/deep v1.1.1 // indirect
	github.com/go-testfixtures/testfixtures v2.5.1+incompatible // indirect
	github.com/go-text/typesetting v0.2.1 // indirect
	github.com/go-toolsmith/astcast v1.1.0 // indirect
	github.com/go-toolsmith/astcopy v1.1.0 // indirect
	github.com/go-toolsmith/astequal v1.1.0 // indirect
	github.com/go-toolsmith/astfmt v1.1.0 // indirect
	github.com/go-toolsmith/astp v1.1.0 // indirect
	github.com/go-toolsmith/pkgload v1.2.2 // indirect
	github.com/go-toolsmith/strparse v1.1.0 // indirect
	github.com/go-toolsmith/typep v1.1.0 // indirect
	github.com/go-viper/mapstructure/v2 v2.5.0 // indirect
	github.com/gobuffalo/attrs v1.0.3 // indirect
	github.com/gobuffalo/depgen v0.2.0 // indirect
	github.com/gobuffalo/envy v1.8.1 // indirect
	github.com/gobuffalo/flect v1.0.2 // indirect
	github.com/gobuffalo/genny v0.6.0 // indirect
	github.com/gobuffalo/gitgen v0.0.0-20190315122116-cc086187d211 // indirect
	github.com/gobuffalo/gogen v0.2.0 // indirect
	github.com/gobuffalo/logger v1.0.7 // indirect
	github.com/gobuffalo/mapi v1.2.1 // indirect
	github.com/gobuffalo/packd v1.0.2 // indirect
	github.com/gobuffalo/packr v1.30.1 // indirect
	github.com/gobuffalo/packr/v2 v2.8.3 // indirect
	github.com/gobuffalo/syncx v0.1.0 // indirect
	github.com/gobwas/glob v0.2.3 // indirect
	github.com/gobwas/httphead v0.1.0 // indirect
	github.com/gobwas/pool v0.2.1 // indirect
	github.com/godror/knownpb v0.1.1 // indirect
	github.com/gofiber/fiber/v2 v2.50.0 // indirect
	github.com/gogo/gateway v1.1.0 // indirect
	github.com/gogo/googleapis v1.4.1 // indirect
	github.com/gogo/status v1.1.1 // indirect
	github.com/gogs/chardet v0.0.0-20211120154057-b7413eaefb8f // indirect
	github.com/gohugoio/hashstructure v0.5.0 // indirect
	github.com/goji/httpauth v0.0.0-20160601135302-2da839ab0f4d // indirect
	github.com/goji/param v0.0.0-20160927210335-d7f49fd7d1ed // indirect
	github.com/gokyle/fswatch v0.0.0-20121217010029-1dbdf8320a69 // indirect
	github.com/golang-jwt/jwt v3.2.2+incompatible // indirect
	github.com/golang-sql/civil v0.0.0-20220223132316-b832511892a9 // indirect
	github.com/golang-sql/sqlexp v0.1.0 // indirect
	github.com/golang/gddo v0.0.0-20210115222349-20d68f94ee1f // indirect
	github.com/golang/glog v1.2.5 // indirect
	github.com/golangci/lint-1 v0.0.0-20191013205115-297bf364a8e0 // indirect
	github.com/golangci/plugin-module-register v0.1.2 // indirect
	github.com/gomarkdown/markdown v0.0.0-20250311123330-531bef5e742b // indirect
	github.com/gomodule/redigo v2.0.0+incompatible // indirect
	github.com/google/cel-spec v0.6.0 // indirect
	github.com/google/certificate-transparency-go v1.1.6 // indirect
	github.com/google/certtostore v1.0.6 // indirect
	github.com/google/deck v0.0.0-20230104221208-105ad94aa8ae // indirect
	github.com/google/gnostic-models v0.7.0 // indirect
	github.com/google/go-containerregistry/pkg/authn/k8schain v0.0.0-20220517194345-84eb52633e96 // indirect
	github.com/google/go-containerregistry/pkg/authn/kubernetes v0.0.0-20220516044946-14395f1b4b4e // indirect
	github.com/google/go-cpy v0.0.0-20211218193943-a9c933c06932 // indirect
	github.com/google/go-dap v0.12.0 // indirect
	github.com/google/go-github/v28 v28.1.1 // indirect
	github.com/google/go-licenses v1.6.0 // indirect
	github.com/google/go-pkcs11 v0.3.0 // indirect
	github.com/google/go-querystring v1.1.0 // indirect
	github.com/google/go-replayers/grpcreplay v1.3.0 // indirect
	github.com/google/go-replayers/httpreplay v1.2.0 // indirect
	github.com/google/go-tpm-tools v0.4.4 // indirect
	github.com/google/go-tspi v0.3.0 // indirect
	github.com/google/gofuzz v1.2.0 // indirect
	github.com/google/licenseclassifier v0.0.0-20250213175939-b5d1a3369749 // indirect
	github.com/google/licenseclassifier/v2 v2.0.0 // indirect
	github.com/google/martian v2.1.1-0.20190517191504-25dcb96d9e51+incompatible // indirect
	github.com/google/martian/v3 v3.3.3 // indirect
	github.com/google/renameio v1.0.1 // indirect
	github.com/google/rpmpack v0.6.0 // indirect
	github.com/google/s2a-go v0.1.11 // indirect
	github.com/google/subcommands v1.2.0 // indirect
	github.com/google/tiff v0.0.0-20161109161721-4b31f3041d9a // indirect
	github.com/google/wire v0.7.0 // indirect
	github.com/google/wycheproof v0.0.0-20191219022705-2196000605e4 // indirect
	github.com/googleapis/cloud-bigtable-clients-test v0.0.4 // indirect
	github.com/googleapis/enterprise-certificate-proxy v0.3.23 // indirect
	github.com/googleapis/gax-go v2.0.2+incompatible // indirect
	github.com/googleapis/gnostic v0.5.5 // indirect
	github.com/googleapis/go-type-adapters v1.0.0 // indirect
	github.com/gookit/assert v0.1.1 // indirect
	github.com/gookit/color v1.6.0 // indirect
	github.com/gophercloud/gophercloud v1.1.1 // indirect
	github.com/gophercloud/gophercloud/v2 v2.9.0 // indirect
	github.com/gopherjs/gopherjs v1.17.2 // indirect
	github.com/goreleaser/goreleaser v0.134.0 // indirect
	github.com/goreleaser/nfpm v1.2.1 // indirect
	github.com/gorilla/context v1.1.1 // indirect
	github.com/gorilla/handlers v1.5.2 // indirect
	github.com/gorilla/securecookie v1.1.2 // indirect
	github.com/gostaticanalysis/analysisutil v0.7.1 // indirect
	github.com/gostaticanalysis/comment v1.4.2 // indirect
	github.com/gostaticanalysis/testutil v0.4.0 // indirect
	github.com/gosuri/uitable v0.0.4 // indirect
	github.com/gotd/getdoc v0.53.0 // indirect
	github.com/gotd/ige v0.2.2 // indirect
	github.com/gotd/neo v0.1.5 // indirect
	github.com/gotd/tl v0.4.0 // indirect
	github.com/grafana/regexp v0.0.0-20250905093917-f7b3be9d1853 // indirect
	github.com/graph-gophers/graphql-go v1.5.0 // indirect
	github.com/gregjones/httpcache v0.0.0-20190611155906-901d90724c79 // indirect
	github.com/groob/plist v0.1.1 // indirect
	github.com/grpc-ecosystem/grpc-opentracing v0.0.0-20180507213350-8e809c8a8645 // indirect
	github.com/gruntwork-io/go-commons v0.8.0 // indirect
	github.com/h2non/parth v0.0.0-20190131123155-b4df798d6542 // indirect
	github.com/hailocab/go-hostpool v0.0.0-20160125115350-e80d13ce29ed // indirect
	github.com/hashicorp/consul/sdk v0.16.1 // indirect
	github.com/hashicorp/errwrap v1.1.0 // indirect
	github.com/hashicorp/go-checkpoint v0.5.0 // indirect
	github.com/hashicorp/go-cleanhttp v0.5.2 // indirect
	github.com/hashicorp/go-cty v1.5.0 // indirect
	github.com/hashicorp/go-getter v1.6.2 // indirect
	github.com/hashicorp/go-immutable-radix v1.3.1 // indirect
	github.com/hashicorp/go-immutable-radix/v2 v2.1.0 // indirect
	github.com/hashicorp/go-memdb v1.3.5 // indirect
	github.com/hashicorp/go-metrics v0.5.4 // indirect
	github.com/hashicorp/go-msgpack v1.1.5 // indirect
	github.com/hashicorp/go-rootcerts v1.0.2 // indirect
	github.com/hashicorp/go-safetemp v1.0.0 // indirect
	github.com/hashicorp/go-secure-stdlib/mlock v0.1.2 // indirect
	github.com/hashicorp/go-secure-stdlib/parseutil v0.2.0 // indirect
	github.com/hashicorp/go-secure-stdlib/strutil v0.1.2 // indirect
	github.com/hashicorp/go-sockaddr v1.0.7 // indirect
	github.com/hashicorp/go-syslog v1.0.0 // indirect
	github.com/hashicorp/go-uuid v1.0.3 // indirect
	github.com/hashicorp/go.net v0.0.1 // indirect
	github.com/hashicorp/hc-install v0.9.2 // indirect
	github.com/hashicorp/hcl v1.0.1-vault-7 // indirect
	github.com/hashicorp/logutils v1.0.0 // indirect
	github.com/hashicorp/mdns v1.0.5 // indirect
	github.com/hashicorp/nomad/api v0.0.0-20260106084653-e8f2200c7039 // indirect
	github.com/hashicorp/serf v0.10.1 // indirect
	github.com/hashicorp/terraform-plugin-sdk v1.17.2 // indirect
	github.com/hashicorp/terraform-registry-address v0.2.5 // indirect
	github.com/hashicorp/terraform-svchost v0.1.1 // indirect
	github.com/hashicorp/vault/sdk v0.9.2 // indirect
	github.com/heetch/avro v0.4.4 // indirect
	github.com/hetznercloud/hcloud-go/v2 v2.33.0 // indirect
	github.com/hexops/gotextdiff v1.0.3 // indirect
	github.com/hhrutter/lzw v1.0.0 // indirect
	github.com/hhrutter/pkcs7 v0.2.0 // indirect
	github.com/hhrutter/tiff v1.0.2 // indirect
	github.com/hjson/hjson-go/v4 v4.3.0 // indirect
	github.com/hpcloud/tail v1.0.1-0.20180514194441-a1dbeea552b7 // indirect
	github.com/huandu/xstrings v1.5.0 // indirect
	github.com/hudl/fargo v1.4.0 // indirect
	github.com/hugelgupf/socketpair v0.0.0-20190730060125-05d35a94e714 // indirect
	github.com/hybridgroup/mjpeg v0.0.0-20140228234708-4680f319790e // indirect
	github.com/ianlancetaylor/demangle v0.0.0-20251118225945-96ee0021ea0f // indirect
	github.com/icrowley/fake v0.0.0-20221112152111-d7b7e2276db2 // indirect
	github.com/icza/mighty v0.0.0-20220812133946-909cba2425e9 // indirect
	github.com/iij/doapi v0.0.0-20190504054126-0bbf12d6d7df // indirect
	github.com/imkira/go-interpol v1.1.0 // indirect
	github.com/in-toto/in-toto-golang v0.9.0 // indirect
	github.com/inconshreveable/log15 v2.16.0+incompatible // indirect
	github.com/inconshreveable/mousetrap v1.1.0 // indirect
	github.com/influxdata/flux v0.199.0 // indirect
	github.com/influxdata/influxdb v1.7.7 // indirect
	github.com/influxdata/influxdb1-client v0.0.0-20220302092344-a9ab5670611c // indirect
	github.com/influxdata/influxql v1.4.1 // indirect
	github.com/influxdata/roaring v0.4.12 // indirect
	github.com/influxdata/usage-client v0.0.0-20160829180054-6d3895376368 // indirect
	github.com/infobloxopen/go-trees v0.0.0-20200715205103-96a057b8dfb9 // indirect
	github.com/inhies/go-bytesize v0.0.0-20220417184213-4913239db9cf // indirect
	github.com/intel/goresctrl v0.10.0 // indirect
	github.com/invopop/yaml v0.3.1 // indirect
	github.com/ionos-cloud/sdk-go/v6 v6.3.6 // indirect
	github.com/iris-contrib/blackfriday v2.0.0+incompatible // indirect
	github.com/iris-contrib/go.uuid v2.0.0+incompatible // indirect
	github.com/iris-contrib/httpexpect/v2 v2.15.2 // indirect
	github.com/iris-contrib/i18n v0.0.0-20171121225848-987a633949d0 // indirect
	github.com/iris-contrib/jade v1.1.4 // indirect
	github.com/iris-contrib/pongo2 v0.0.1 // indirect
	github.com/iris-contrib/schema v0.0.6 // indirect
	github.com/itchyny/go-yaml v0.0.0-20261030110000-18a91f8189a6 // indirect
	github.com/itchyny/timefmt-go v0.1.9 // indirect
	github.com/jackc/chunkreader v1.0.0 // indirect
	github.com/jackc/chunkreader/v2 v2.0.1 // indirect
	github.com/jackc/fake v0.0.0-20150926172116-812a484cc733 // indirect
	github.com/jackc/pgmock v0.0.0-20210724152146-4ad1a8207f65 // indirect
	github.com/jackc/pgpassfile v1.0.0 // indirect
	github.com/jackc/pgservicefile v0.0.0-20240606120523-5a60cdf6a761 // indirect
	github.com/jackc/puddle v1.3.0 // indirect
	github.com/jackc/puddle/v2 v2.2.2 // indirect
	github.com/jba/printsrc v0.2.2 // indirect
	github.com/jba/templatecheck v0.7.1 // indirect
	github.com/jbenet/go-context v0.0.0-20150711004518-d14ea06fba99 // indirect
	github.com/jcmturner/aescts/v2 v2.0.0 // indirect
	github.com/jcmturner/dnsutils/v2 v2.0.0 // indirect
	github.com/jcmturner/gofork v1.7.6 // indirect
	github.com/jcmturner/goidentity/v6 v6.0.1 // indirect
	github.com/jcmturner/rpc/v2 v2.0.3 // indirect
	github.com/jdx/go-netrc v1.0.0 // indirect
	github.com/jedib0t/go-pretty/v6 v6.6.0 // indirect
	github.com/jensneuse/byte-template v0.0.0-20231025215717-69252eb3ed56 // indirect
	github.com/jensneuse/diffview v1.0.0 // indirect
	github.com/jhump/gopoet v0.1.0 // indirect
	github.com/jhump/goprotoc v0.5.0 // indirect
	github.com/jimstudt/http-authentication v0.0.0-20140401203705-3eca13d6893a // indirect
	github.com/jinzhu/copier v0.3.5 // indirect
	github.com/jinzhu/now v1.1.5 // indirect
	github.com/joefitzgerald/rainbow-reporter v0.1.0 // indirect
	github.com/jon-whit/go-grpc-prometheus v1.4.0 // indirect
	github.com/jordanlewis/gcassert v0.0.0-20250430164644-389ef753e22e // indirect
	github.com/josharian/intern v1.0.0 // indirect
	github.com/josharian/native v1.1.0 // indirect
	github.com/jpillora/backoff v1.0.0 // indirect
	github.com/jsimonetti/rtnetlink v1.3.5 // indirect
	github.com/jsimonetti/rtnetlink/v2 v2.0.1 // indirect
	github.com/jstemmer/go-junit-report v1.0.0 // indirect
	github.com/jstemmer/go-junit-report/v2 v2.1.0 // indirect
	github.com/jsternberg/zap-logfmt v1.3.0 // indirect
	github.com/jtolds/gls v4.20.0+incompatible // indirect
	github.com/judwhite/go-svc v1.2.1 // indirect
	github.com/juju/errors v1.0.0 // indirect
	github.com/juju/loggo v1.0.0 // indirect
	github.com/juju/ratelimit v1.0.2-0.20191002062651-f60b32039441 // indirect
	github.com/juju/testing v0.0.0-20180920084828-472a3e8b2073 // indirect
	github.com/julienschmidt/httprouter v1.3.0 // indirect
	github.com/jung-kurt/gofpdf v1.16.2 // indirect
	github.com/jwilder/encoding v0.0.0-20170811194829-b4e1701a28ef // indirect
	github.com/k-sone/critbitgo v1.4.0 // indirect
	github.com/k0kubun/colorstring v0.0.0-20150214042306-9440f1994b88 // indirect
	github.com/k0kubun/pp/v3 v3.5.1 // indirect
	github.com/k14s/difflib v0.0.0-20201117154628-0c031775bf57 // indirect
	github.com/k14s/starlark-go v0.0.0-20200720175618-3a5c849cc368 // indirect
	github.com/kardianos/osext v0.0.0-20190222173326-2bc1f35cddc0 // indirect
	github.com/karlseguin/expect v1.0.8 // indirect
	github.com/karrick/godirwalk v1.17.0 // indirect
	github.com/kataras/blocks v0.0.8 // indirect
	github.com/kataras/golog v0.1.12 // indirect
	github.com/kataras/iris/v12 v12.2.11 // indirect
	github.com/kataras/neffos v0.0.24-0.20240408172741-99c879ba0ede // indirect
	github.com/kataras/pio v0.0.13 // indirect
	github.com/kataras/sitemap v0.0.6 // indirect
	github.com/kataras/tunnel v0.0.4 // indirect
	github.com/kevinburke/ssh_config v1.2.0 // indirect
	github.com/kevinmbeaulieu/eq-go v1.0.0 // indirect
	github.com/kingledion/go-tools v0.6.0 // indirect
	github.com/kisielk/errcheck v1.6.2 // indirect
	github.com/kisielk/gotool v1.0.0 // indirect
	github.com/kisielk/sqlstruct v0.0.0-20210630145711-dae28ed37023 // indirect
	github.com/klauspost/asmfmt v1.3.2 // indirect
	github.com/klauspost/cpuid v1.3.1 // indirect
	github.com/klauspost/crc32 v1.3.0 // indirect
	github.com/klauspost/pgzip v1.2.6 // indirect
	github.com/knadh/koanf/maps v0.1.2 // indirect
	github.com/knadh/koanf/providers/confmap v1.0.1 // indirect
	github.com/knadh/koanf/v2 v2.3.0 // indirect
	github.com/knqyf263/go-plugin v0.9.0 // indirect
	github.com/kolo/xmlrpc v0.0.0-20220921171641-a4b6fa1dd06b // indirect
	github.com/konsorten/go-windows-terminal-sequences v1.0.3 // indirect
	github.com/kr/fs v0.1.0 // indirect
	github.com/kr/logfmt v0.0.0-20210122060352-19f9bcb100e6 // indirect
	github.com/kr/pty v1.1.8 // indirect
	github.com/kylelemons/godebug v1.1.0 // indirect
	github.com/labbsr0x/bindman-dns-webhook v1.0.2 // indirect
	github.com/labbsr0x/goh v1.0.1 // indirect
	github.com/labstack/echo v3.3.10+incompatible // indirect
	github.com/labstack/echo-contrib v0.12.0 // indirect
	github.com/labstack/gommon v0.4.2 // indirect
	github.com/lann/builder v0.0.0-20180802200727-47ae307949d0 // indirect
	github.com/lann/ps v0.0.0-20150810152359-62de8c46ede0 // indirect
	github.com/lestrrat-go/backoff/v2 v2.0.8 // indirect
	github.com/lestrrat-go/blackmagic v1.0.4 // indirect
	github.com/lestrrat-go/codegen v1.0.4 // indirect
	github.com/lestrrat-go/httpcc v1.0.1 // indirect
	github.com/lestrrat-go/httprc v1.0.4 // indirect
	github.com/lestrrat-go/httprc/v3 v3.0.0 // indirect
	github.com/lestrrat-go/iter v1.0.2 // indirect
	github.com/lestrrat-go/jwx v1.2.29 // indirect
	github.com/lestrrat-go/jwx/v3 v3.0.10 // indirect
	github.com/lestrrat-go/option v1.0.1 // indirect
	github.com/lestrrat-go/option/v2 v2.0.0 // indirect
	github.com/lestrrat-go/xstrings v0.0.0-20220901080742-cacb16b8ddb7 // indirect
	github.com/letsencrypt/boulder v0.0.0-20230907030200-6d76a0f91e1e // indirect
	github.com/lib/pq v1.12.0 // indirect
	github.com/liggitt/tabwriter v0.0.0-20181228230101-89fcab3d43de // indirect
	github.com/lightstep/lightstep-tracer-common/golang/gogo v0.0.0-20210210170715-a8dfcb80d3a7 // indirect
	github.com/lightstep/lightstep-tracer-go v0.26.0 // indirect
	github.com/linode/linodego v1.63.0 // indirect
	github.com/liquidweb/liquidweb-go v1.6.3 // indirect
	github.com/lithammer/dedent v1.1.0 // indirect
	github.com/lithammer/fuzzysearch v1.1.8 // indirect
	github.com/lni/dragonboat/v3 v3.3.8 // indirect
	github.com/lni/goutils v1.4.0 // indirect
	github.com/logrusorgru/aurora v2.0.3+incompatible // indirect
	github.com/logrusorgru/aurora/v3 v3.0.0 // indirect
	github.com/logrusorgru/aurora/v4 v4.0.0 // indirect
	github.com/lucas-clemente/quic-go v0.13.1 // indirect
	github.com/lucasb-eyer/go-colorful v1.4.0 // indirect
	github.com/lufia/plan9stats v0.0.0-20251013123823-9fd1530e3ec3 // indirect
	github.com/lunixbochs/struc v0.0.0-20200707160740-784aaebc1d40 // indirect
	github.com/lyft/protoc-gen-star v0.6.1 // indirect
	github.com/lyft/protoc-gen-star/v2 v2.0.4 // indirect
	github.com/lyft/protoc-gen-validate v0.0.13 // indirect
	github.com/lytics/hll v0.0.0-20180410160152-70adc917ce99 // indirect
	github.com/m3db/prometheus_client_golang v0.8.1 // indirect
	github.com/m3db/prometheus_client_model v0.2.1 // indirect
	github.com/m3db/prometheus_common v0.1.0 // indirect
	github.com/m3db/prometheus_procfs v0.8.1 // indirect
	github.com/magefile/mage v1.15.0 // indirect
	github.com/mailgun/raymond/v2 v2.0.48 // indirect
	github.com/mandykoh/go-parallel v0.1.0 // indirect
	github.com/markbates/errx v1.1.0 // indirect
	github.com/markbates/oncer v1.0.0 // indirect
	github.com/markbates/safe v1.0.1 // indirect
	github.com/marten-seemann/chacha20 v0.2.0 // indirect
	github.com/marten-seemann/qpack v0.2.1 // indirect
	github.com/marten-seemann/qtls v0.10.0 // indirect
	github.com/martini-contrib/render v0.0.0-20150707142108-ec18f8345a11 // indirect
	github.com/maruel/natural v1.1.1 // indirect
	github.com/maruel/panicparse/v2 v2.5.0 // indirect
	github.com/masterzen/simplexml v0.0.0-20190410153822-31eea3082786 // indirect
	github.com/matryer/moq v0.6.0 // indirect
	github.com/matryer/try v0.0.0-20161228173917-9ac251b645a2 // indirect
	github.com/mattn/go-colorable v0.1.16 // indirect
	github.com/mattn/go-ieproxy v0.0.1 // indirect
	github.com/mattn/go-localereader v0.0.1 // indirect
	github.com/mattn/go-pointer v0.0.1 // indirect
	github.com/mattn/go-runewidth v0.0.31 // indirect
	github.com/mattn/go-shellwords v1.0.12 // indirect
	github.com/mattn/go-tty v0.0.4 // indirect
	github.com/mattn/go-zglob v0.0.3 // indirect
	github.com/mattn/goveralls v0.0.11 // indirect
	github.com/matttproud/golang_protobuf_extensions v1.0.4 // indirect
	github.com/matttproud/golang_protobuf_extensions/v2 v2.0.0 // indirect
	github.com/maxatome/go-testdeep v1.14.0 // indirect
	github.com/maxbrunsfeld/counterfeiter/v6 v6.5.0 // indirect
	github.com/mccutchen/go-httpbin/v2 v2.14.0 // indirect
	github.com/mdlayher/ethernet v0.0.0-20220221185849-529eae5b6118 // indirect
	github.com/mdlayher/raw v0.0.0-20191009151244-50f2db8cc065 // indirect
	github.com/mdlayher/socket v0.6.0 // indirect
	github.com/mediocregopher/mediocre-go-lib v0.0.0-20190730033908-c20f884d6844 // indirect
	github.com/mediocregopher/radix/v3 v3.8.1 // indirect
	github.com/mgutz/ansi v0.0.0-20200706080929-d51e80ef957d // indirect
	github.com/mgutz/goa v0.0.0-20200227234702-6e81f962a115 // indirect
	github.com/mgutz/logxi v0.0.0-20161027140823-aebf8a7d67ab // indirect
	github.com/mgutz/minimist v0.0.0-20151219120022-39eb8cf573ca // indirect
	github.com/mgutz/str v1.2.0 // indirect
	github.com/mgutz/to v1.0.0 // indirect
	github.com/mholt/certmagic v0.8.3 // indirect
	github.com/michaelkedar/xml v0.0.0-20250501021638-021a7b1a061e // indirect
	github.com/microcosm-cc/bluemonday v1.0.27 // indirect
	github.com/mikelolasagasti/xz v1.0.1 // indirect
	github.com/milvus-io/milvus-proto/go-api/v2 v2.4.10-0.20240819025435-512e3b98866a // indirect
	github.com/minio/asm2plan9s v0.0.0-20200509001527-cdd76441f9d8 // indirect
	github.com/minio/c2goasm v0.0.0-20190812172519-36a3d3bbc4f3 // indirect
	github.com/minio/crc64nvme v1.1.1 // indirect
	github.com/minio/highwayhash v1.0.2 // indirect
	github.com/mitchellh/cli v1.1.5 // indirect
	github.com/mitchellh/go-testing-interface v1.14.1 // indirect
	github.com/mitchellh/go-vnc v0.0.0-20150629162542-723ed9867aed // indirect
	github.com/mitchellh/go-wordwrap v1.0.1 // indirect
	github.com/mitchellh/gox v1.0.1 // indirect
	github.com/mitchellh/hashstructure/v2 v2.0.2 // indirect
	github.com/mitchellh/iochan v1.0.0 // indirect
	github.com/mitchellh/osext v0.0.0-20151018003038-5e2d6d41470f // indirect
	github.com/mitchellh/reflectwalk v1.0.2 // indirect
	github.com/mjibson/esc v0.2.0 // indirect
	github.com/mkevac/debugcharts v0.0.0-20191222103121-ae1c48aa8615 // indirect
	github.com/moby/buildkit v0.25.1 // indirect
	github.com/moby/docker-image-spec v1.3.1 // indirect
	github.com/moby/go-archive v0.3.0 // indirect
	github.com/moby/locker v1.0.1 // indirect
	github.com/moby/patternmatcher v0.6.1 // indirect
	github.com/moby/pubsub v1.0.0 // indirect
	github.com/moby/spdystream v0.5.1 // indirect
	github.com/moby/swarmkit/v2 v2.0.0-20240611172349-ea1a7cec35cb // indirect
	github.com/moby/sys/atomicwriter v0.1.0 // indirect
	github.com/moby/sys/capability v0.4.0 // indirect
	github.com/moby/sys/mount v0.3.5 // indirect
	github.com/moby/sys/mountinfo v0.7.2 // indirect
	github.com/moby/sys/reexec v0.1.0 // indirect
	github.com/moby/sys/sequential v0.7.0 // indirect
	github.com/moby/sys/signal v0.7.1 // indirect
	github.com/moby/sys/symlink v0.3.0 // indirect
	github.com/moby/sys/user v0.4.1 // indirect
	github.com/moby/sys/userns v0.1.0 // indirect
	github.com/moby/term v0.5.2 // indirect
	github.com/moby/vpnkit v0.5.0 // indirect
	github.com/modern-go/concurrent v0.0.0-20180306012644-bacd9c7ef1dd // indirect
	github.com/modocache/gover v0.0.0-20171022184752-b58185e213c5 // indirect
	github.com/mohae/deepcopy v0.0.0-20170929034955-c48cc78d4826 // indirect
	github.com/monochromegane/go-gitignore v0.0.0-20200626010858-205db1a8cc00 // indirect
	github.com/morikuni/aec v1.0.0 // indirect
	github.com/mostynb/go-grpc-compression v1.2.3 // indirect
	github.com/mostynb/zstdpool-syncpool v0.0.13 // indirect
	github.com/moul/http2curl v1.0.0 // indirect
	github.com/mozilla/tls-observatory v0.0.0-20210609171429-7bc42856d2e5 // indirect
	github.com/mpvl/unique v0.0.0-20150818121801-cbe035fff7de // indirect
	github.com/mrunalp/fileutils v0.5.1 // indirect
	github.com/mschoch/smat v0.2.0 // indirect
	github.com/muesli/ansi v0.0.0-20230316100256-276c6243b2f6 // indirect
	github.com/muesli/cancelreader v0.2.2 // indirect
	github.com/muesli/mango v0.1.0 // indirect
	github.com/muesli/mango-cobra v1.2.0 // indirect
	github.com/muesli/mango-pflag v0.1.0 // indirect
	github.com/muesli/reflow v0.3.0 // indirect
	github.com/muesli/roff v0.1.0 // indirect
	github.com/muesli/termenv v0.16.0 // indirect
	github.com/munnerz/crd-schema-fuzz v1.0.0 // indirect
	github.com/munnerz/goautoneg v0.0.0-20191010083416-a7dc8b61c822 // indirect
	github.com/mwitkow/go-conntrack v0.0.0-20190716064945-2f068394615f // indirect
	github.com/mwitkow/go-proto-validators v0.2.0 // indirect
	github.com/mwitkow/grpc-proxy v0.0.0-20250813121105-2866842de9a5 // indirect
	github.com/mxk/go-flowrate v0.0.0-20140419014527-cca7078d478f // indirect
	github.com/namedotcom/go v0.0.0-20180403034216-08470befbe04 // indirect
	github.com/naoina/go-stringutil v0.1.0 // indirect
	github.com/naoina/toml v0.1.1 // indirect
	github.com/natefinch/atomic v1.0.1 // indirect
	github.com/natefinch/wrap v0.2.0 // indirect
	github.com/nats-io/jwt v1.2.2 // indirect
	github.com/nats-io/nats-server/v2 v2.9.11 // indirect
	github.com/nbio/st v0.0.0-20140626010706-e9e8d9816f32 // indirect
	github.com/nbutton23/zxcvbn-go v0.0.0-20210217022336-fa2cb2858354 // indirect
	github.com/ncruces/go-strftime v1.0.0 // indirect
	github.com/ncw/swift v1.0.53 // indirect
	github.com/neelance/astrewrite v0.0.0-20160511093645-99348263ae86 // indirect
	github.com/neelance/sourcemap v0.0.0-20200213170602-2833bce08e4c // indirect
	github.com/networkplumbing/go-nft v0.4.0 // indirect
	github.com/newrelic/go-agent/v3 v3.35.1 // indirect
	github.com/nfnt/resize v0.0.0-20180221191011-83c6a9932646 // indirect
	github.com/niemeyer/pretty v0.0.0-20200227124842-a10e7caefd8e // indirect
	github.com/notedit/rtmp v0.0.2 // indirect
	github.com/nozzle/throttler v0.0.0-20180817012639-2ea982251481 // indirect
	github.com/nrdcg/auroradns v1.1.0 // indirect
	github.com/nrdcg/goinwx v0.8.1 // indirect
	github.com/nrdcg/namesilo v0.2.1 // indirect
	github.com/nsf/jsondiff v0.0.0-20230430225905-43f6cf3098c1 // indirect
	github.com/oasdiff/yaml v0.0.0-20250309154309-f31be36b4037 // indirect
	github.com/oasdiff/yaml3 v0.0.0-20250309153720-d2182401db90 // indirect
	github.com/oklog/oklog v0.3.2 // indirect
	github.com/oklog/run v1.2.0 // indirect
	github.com/oklog/ulid v1.3.1 // indirect
	github.com/oklog/ulid/v2 v2.1.1 // indirect
	github.com/olivere/elastic v6.2.37+incompatible // indirect
	github.com/op/go-logging v0.0.0-20160315200505-970db520ece7 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/extension/encoding v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/extension/encoding/otlpencodingextension v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/common v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/coreinternal v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/exp/metrics v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/filter v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/healthcheck v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/pdatautil v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/internal/sharedcomponent v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/resourcetotelemetry v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/status v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/translator/opencensus v0.60.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/translator/prometheus v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/pkg/translator/zipkin v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/processor/deltatocumulativeprocessor v0.144.0 // indirect
	github.com/open-telemetry/opentelemetry-collector-contrib/receiver/prometheusreceiver v0.144.0 // indirect
	github.com/openconfig/gribi v1.0.0 // indirect
	github.com/openconfig/grpctunnel v0.0.0-20220819142823-6f5422b8ca70 // indirect
	github.com/opencontainers/cgroups v0.0.6 // indirect
	github.com/opencontainers/runc v1.2.3 // indirect
	github.com/opencontainers/runtime-tools v0.9.1-0.20250523060157-0ea5ed0382a2 // indirect
	github.com/opencontainers/selinux v1.13.1 // indirect
	github.com/openpcc/bhttp v0.0.73 // indirect
	github.com/openpcc/twoway v0.0.73 // indirect
	github.com/opentracing-contrib/go-observer v0.0.0-20170622124052-a52f23424492 // indirect
	github.com/opentracing/basictracer-go v1.1.0 // indirect
	github.com/openzipkin-contrib/zipkin-go-opentracing v0.5.0 // indirect
	github.com/openzipkin/zipkin-go v0.4.3 // indirect
	github.com/oracle/oci-go-sdk v24.3.0+incompatible // indirect
	github.com/orcaman/concurrent-map/v2 v2.0.1 // indirect
	github.com/orcaman/writerseeker v0.0.0-20200621085525-1d3f536ff85e // indirect
	github.com/ory/dockertest/v3 v3.10.0 // indirect
	github.com/oschwald/geoip2-golang v1.13.0 // indirect
	github.com/oschwald/maxminddb-golang v1.13.0 // indirect
	github.com/ossf/osv-schema/bindings/go v0.0.0-20260129002236-09a17f85b44a // indirect
	github.com/otiai10/curr v1.0.0 // indirect
	github.com/otiai10/mint v1.6.3 // indirect
	github.com/outcaste-io/ristretto v0.2.3 // indirect
	github.com/ovh/go-ovh v1.9.0 // indirect
	github.com/owenrumney/go-sarif v1.1.1 // indirect
	github.com/owenrumney/go-sarif/v2 v2.3.3 // indirect
	github.com/oxtoacart/bpool v0.0.0-20190530202638-03653db5a59c // indirect
	github.com/pact-foundation/pact-go v1.7.0 // indirect
	github.com/pascaldekloe/goe v0.1.0 // indirect
	github.com/patrickmn/go-cache v2.1.0+incompatible // indirect
	github.com/paulbellamy/ratecounter v0.2.0 // indirect
	github.com/paulmach/protoscan v0.2.1 // indirect
	github.com/pavlo-v-chernykh/keystore-go/v4 v4.5.0 // indirect
	github.com/pb33f/ordered-map/v2 v2.3.1 // indirect
	github.com/pborman/getopt v1.1.0 // indirect
	github.com/pborman/getopt/v2 v2.1.0 // indirect
	github.com/pelletier/go-buffruneio v0.3.0 // indirect
	github.com/pelletier/go-toml v1.9.5 // indirect
	github.com/pelletier/go-toml/v2 v2.4.2 // indirect
	github.com/performancecopilot/speed v3.0.0+incompatible // indirect
	github.com/perimeterx/marshmallow v1.1.5 // indirect
	github.com/petar-dambovaliev/aho-corasick v0.0.0-20240411101913-e07a1f0e8eb4 // indirect
	github.com/petar/GoLLRB v0.0.0-20130427215148-53be0d36a84c // indirect
	github.com/peterbourgon/diskv v2.0.1+incompatible // indirect
	github.com/peterbourgon/diskv/v3 v3.0.1 // indirect
	github.com/petermattis/goid v0.0.0-20260113132338-7c7de50cc741 // indirect
	github.com/pganalyze/pg_query_go/v6 v6.1.0 // indirect
	github.com/phayes/freeport v0.0.0-20220201140144-74d24b5ae9f5 // indirect
	github.com/phayes/permbits v0.0.0-20190612203442-39d7c581d2ee // indirect
	github.com/phf/go-queue v0.0.0-20170504031614-9abe38d0371d // indirect
	github.com/philhofer/fwd v1.2.0 // indirect
	github.com/phpdave11/gofpdf v1.4.2 // indirect
	github.com/phpdave11/gofpdi v1.0.15 // indirect
	github.com/pingcap/check v0.0.0-20211026125417-57bd13f7b5f0 // indirect
	github.com/pingcap/failpoint v0.0.0-20251231045439-91d91e123837 // indirect
	github.com/pingcap/go-ycsb v1.0.1 // indirect
	github.com/pingcap/log v1.1.1-0.20241212030209-7e3ff8601a2a // indirect
	github.com/pingcap/tidb/pkg/parser v0.0.0-20260219190905-9b9281fa8d6d // indirect
	github.com/pingcap/tipb v0.0.0-20220825135535-d6f1aebebabd // indirect
	github.com/pion/dtls/v2 v2.2.12 // indirect
	github.com/pion/ice/v2 v2.3.35 // indirect
	github.com/pion/mdns v0.0.12 // indirect
	github.com/pion/mdns/v2 v2.1.0 // indirect
	github.com/pion/randutil v0.1.0 // indirect
	github.com/pion/srtp/v2 v2.0.20 // indirect
	github.com/pion/stun v0.6.1 // indirect
	github.com/pion/stun/v3 v3.0.2 // indirect
	github.com/pion/transport v0.14.1 // indirect
	github.com/pion/transport/v2 v2.2.10 // indirect
	github.com/pion/transport/v5 v5.1.1 // indirect
	github.com/pion/turn/v2 v2.1.6 // indirect
	github.com/pion/turn/v4 v4.1.3 // indirect
	github.com/pion/udp v0.1.1 // indirect
	github.com/pion/udp/v2 v2.0.1 // indirect
	github.com/pires/go-proxyproto v0.8.1 // indirect
	github.com/pjbgf/sha1cd v0.6.0 // indirect
	github.com/pkg/profile v1.7.0 // indirect
	github.com/posener/complete v1.2.3 // indirect
	github.com/power-devops/perfstat v0.0.0-20240221224432-82ca36839d55 // indirect
	github.com/pquerna/otp v1.4.0 // indirect
	github.com/prashantv/gostub v1.1.0 // indirect
	github.com/prashantv/protectmem v0.0.0-20171002184600-e20412882b3a // indirect
	github.com/pressly/goose/v3 v3.24.2 // indirect
	github.com/prometheus/alertmanager v0.30.0 // indirect
	github.com/prometheus/exporter-toolkit v0.15.1 // indirect
	github.com/prometheus/sigv4 v0.3.0 // indirect
	github.com/prometheus/statsd_exporter v0.27.1 // indirect
	github.com/prometheus/tsdb v0.10.0 // indirect
	github.com/pseudomuto/protokit v0.2.0 // indirect
	github.com/pterm/pterm v0.12.82 // indirect
	github.com/puzpuzpuz/xsync/v3 v3.5.1 // indirect
	github.com/quasilyte/go-ruleguard/dsl v0.3.22 // indirect
	github.com/quasilyte/go-ruleguard/rules v0.0.0-20211022131956-028d6511ab71 // indirect
	github.com/quasilyte/gogrep v0.5.0 // indirect
	github.com/quasilyte/regex/syntax v0.0.0-20210819130434-b3f0c404a727 // indirect
	github.com/quasilyte/stdinfo v0.0.0-20220114132959-f7386bf02567 // indirect
	github.com/quic-go/go-ossfuzz-seeds v0.1.0 // indirect
	github.com/quic-go/qpack v0.6.0 // indirect
	github.com/quic-go/webtransport-go v0.13.0 // indirect
	github.com/r3labs/sse v0.0.0-20210224172625-26fe804710bc // indirect
	github.com/r3labs/sse/v2 v2.10.0 // indirect
	github.com/raff/goble v0.0.0-20190909174656-72afc67d6a99 // indirect
	github.com/rainycape/memcache v0.0.0-20150622160815-1031fa0ce2f2 // indirect
	github.com/refraction-networking/utls v1.8.2 // indirect
	github.com/reinaldoborges/cmac v0.0.0-20250904213048-591cd8546fab // indirect
	github.com/remyoudompheng/bigfft v0.0.0-20230129092748-24d4a6f8daec // indirect
	github.com/retailnext/hllpp v1.0.0 // indirect
	github.com/revel/revel v1.1.0 // indirect
	github.com/rexray/gocsi v1.2.2 // indirect
	github.com/richardlehane/mscfb v1.0.4 // indirect
	github.com/richardlehane/msoleps v1.0.4 // indirect
	github.com/rifflock/lfshook v0.0.0-20180920164130-b9218ef580f5 // indirect
	github.com/riobard/go-bloom v0.0.0-20200614022211-cdc8013cb5b3 // indirect
	github.com/riza-io/grpc-go v0.2.0 // indirect
	github.com/robfig/cron v1.2.0 // indirect
	github.com/rogpeppe/fastuuid v1.2.0 // indirect
	github.com/rogpeppe/go-charset v0.0.0-20190617161244-0dc95cdf6f31 // indirect
	github.com/rogpeppe/testscript v1.1.0 // indirect
	github.com/rootless-containers/rootlesskit v1.1.1 // indirect
	github.com/rootless-containers/rootlesskit/v2 v2.0.1 // indirect
	github.com/rs/xid v1.6.0 // indirect
	github.com/rs/zerolog v1.34.0 // indirect
	github.com/rubenv/sql-migrate v1.7.0 // indirect
	github.com/rubiojr/go-vhd v0.0.0-20200706122120-ccecf6c0760f // indirect
	github.com/russross/blackfriday v1.6.0 // indirect
	github.com/russross/blackfriday/v2 v2.1.0 // indirect
	github.com/rust-secure-code/go-rustaudit v0.0.0-20250226111315-e20ec32e963c // indirect
	github.com/ruudk/golang-pdf417 v0.0.0-20201230142125-a7e3863a1245 // indirect
	github.com/ryanuber/columnize v2.1.2+incompatible // indirect
	github.com/ryanuber/go-glob v1.0.0 // indirect
	github.com/sacloud/libsacloud v1.36.2 // indirect
	github.com/saferwall/pe v1.5.7 // indirect
	github.com/sagikazarmark/crypt v0.19.0 // indirect
	github.com/sagikazarmark/locafero v0.7.0 // indirect
	github.com/sagikazarmark/slog-shim v0.1.0 // indirect
	github.com/sahilm/fuzzy v0.1.1 // indirect
	github.com/samuel/go-thrift v0.0.0-20210915161234-7b67f98e972f // indirect
	github.com/samuel/go-zookeeper v0.0.0-20201211165307-7117e9ea2414 // indirect
	github.com/sanity-io/litter v1.5.5 // indirect
	github.com/sasha-s/go-deadlock v0.3.5 // indirect
	github.com/sassoftware/go-rpmutils v0.2.0 // indirect
	github.com/savsgio/gotils v0.0.0-20240704082632-aef3928b8a38 // indirect
	github.com/scaleway/scaleway-sdk-go v1.0.0-beta.36 // indirect
	github.com/schollz/closestmatch v2.1.0+incompatible // indirect
	github.com/schollz/jsonstore v1.1.0 // indirect
	github.com/sclevine/agouti v3.0.0+incompatible // indirect
	github.com/sclevine/spec v1.4.0 // indirect
	github.com/sean-/seed v0.0.0-20170313163322-e2103e2c3529 // indirect
	github.com/sebdah/goldie v1.0.0 // indirect
	github.com/secDre4mer/pkcs7 v0.0.0-20240322103146-665324a4461d // indirect
	github.com/seccomp/libseccomp-golang v0.10.0 // indirect
	github.com/secsy/goftp v0.0.0-20200609142545-aa2de14babf4 // indirect
	github.com/secure-systems-lab/go-securesystemslib v0.9.0 // indirect
	github.com/securego/gosec v0.0.0-20200203094520-d13bb6d2420c // indirect
	github.com/segmentio/asm v1.2.1 // indirect
	github.com/segmentio/encoding v0.5.4 // indirect
	github.com/segmentio/fasthash v1.0.3 // indirect
	github.com/segmentio/ksuid v1.0.4 // indirect
	github.com/sethgrid/pester v1.2.0 // indirect
	github.com/shibumi/go-pathspec v1.3.0 // indirect
	github.com/shoenig/go-m1cpu v0.2.1 // indirect
	github.com/shoenig/test v1.12.2 // indirect
	github.com/shurcooL/httpfs v0.0.0-20230704072500-f1e31cf0ba5c // indirect
	github.com/shurcooL/httpgzip v0.0.0-20190720172056-320755c1c1b0 // indirect
	github.com/shurcooL/sanitized_anchor_name v1.0.0 // indirect
	github.com/shurcooL/vfsgen v0.0.0-20230704071429-0000e147ea92 // indirect
	github.com/siddontang/go v0.0.0-20180604090527-bdc77568d726 // indirect
	github.com/sigurn/crc16 v0.0.0-20211026045750-20ab5afb07e3 // indirect
	github.com/sigurn/crc8 v0.0.0-20220107193325-2243fe600f9f // indirect
	github.com/skeema/knownhosts v1.3.1 // indirect
	github.com/skratchdot/open-golang v0.0.0-20200116055534-eef842397966 // indirect
	github.com/slackhq/nebula v1.6.1 // indirect
	github.com/slok/go-http-metrics v0.13.0 // indirect
	github.com/smallstep/assert v0.0.0-20200723003110-82e2b9b3b262 // indirect
	github.com/smallstep/certinfo v1.12.0 // indirect
	github.com/smallstep/go-attestation v0.4.4-0.20240109183208-413678f90935 // indirect
	github.com/smallstep/scep v0.0.0-20231024192529-aee96d7ad34d // indirect
	github.com/smallstep/truststore v0.13.0 // indirect
	github.com/smallstep/zcrypto v0.0.0-20221001003018-1ab2364d2a91 // indirect
	github.com/smallstep/zlint v0.0.0-20220930192201-67fb4aa21910 // indirect
	github.com/smartystreets/assertions v1.13.1 // indirect
	github.com/smartystreets/go-aws-auth v0.0.0-20180515143844-0c1422d1fdb9 // indirect
	github.com/smartystreets/goconvey v1.8.0 // indirect
	github.com/smartystreets/gunit v1.4.3 // indirect
	github.com/smartystreets/mafsa v1.1.0 // indirect
	github.com/soheilhy/cmux v0.1.5 // indirect
	github.com/songgao/water v0.0.0-20200317203138-2b4b6d7c09d8 // indirect
	github.com/sosodev/duration v1.4.0 // indirect
	github.com/sourcegraph/conc v0.3.0 // indirect
	github.com/spaolacci/murmur3 v1.1.0 // indirect
	github.com/spdx/gordf v0.0.0-20221230105357-b735bd5aac89 // indirect
	github.com/spdx/tools-golang v0.5.5 // indirect
	github.com/speakeasy-api/jsonpath v0.6.0 // indirect
	github.com/speakeasy-api/openapi-overlay v0.10.2 // indirect
	github.com/spf13/jwalterweatherman v1.1.0 // indirect
	github.com/spiffe/go-spiffe/v2 v2.8.1 // indirect
	github.com/spiral/errors v1.0.12 // indirect
	github.com/src-d/gcfg v1.4.0 // indirect
	github.com/ssgreg/nlreturn v1.0.5 // indirect
	github.com/stackitcloud/stackit-sdk-go/core v0.20.1 // indirect
	github.com/standard-webhooks/standard-webhooks/libraries v0.0.1 // indirect
	github.com/stefanberger/go-pkcs11uri v0.0.0-20230803200340-78284954bff6 // indirect
	github.com/stoewer/go-strcase v1.3.1 // indirect
	github.com/streadway/handy v0.0.0-20200128134331-0f66f006fb2e // indirect
	github.com/streadway/quantile v0.0.0-20220407130108-4246515d968d // indirect
	github.com/stretchr/objx v0.5.3 // indirect
	github.com/stvp/tempredis v0.0.0-20181119212430-b82af8480203 // indirect
	github.com/subeshb1/wasm-go-image-to-ascii v0.0.0-20200725121413-d828986df340 // indirect
	github.com/subosito/gotenv v1.6.0 // indirect
	github.com/substrait-io/substrait v0.81.0 // indirect
	github.com/substrait-io/substrait-go v0.4.2 // indirect
	github.com/substrait-io/substrait-go/v7 v7.4.0 // indirect
	github.com/substrait-io/substrait-protobuf/go v0.81.0 // indirect
	github.com/sunfish-shogi/bufseekio v0.0.0-20210207115823-a4185644b365 // indirect
	github.com/syndtr/gocapability v0.0.0-20200815063812-42c35b437635 // indirect
	github.com/tadglines/go-pkgs v0.0.0-20210623144937-b983b20f54f9 // indirect
	github.com/tam7t/hpkp v0.0.0-20160821193359-2b70b4024ed5 // indirect
	github.com/tchap/go-patricia/v2 v2.3.3 // indirect
	github.com/tdewolff/parse/v2 v2.7.15 // indirect
	github.com/tdewolff/test v1.0.11-0.20240106005702-7de5f7df4739 // indirect
	github.com/temporalio/features v0.0.0-20231218231852-27c681667dae // indirect
	github.com/temporalio/features/features v1.0.0 // indirect
	github.com/temporalio/features/harness/go v1.0.0 // indirect
	github.com/temporalio/tchannel-go v1.22.1 // indirect
	github.com/temporalio/tctl-kit v0.0.0-20250107205014-58462b03dfb2 // indirect
	github.com/tenntenn/modver v1.0.1 // indirect
	github.com/tenntenn/text/transform v0.0.0-20200319021203-7eef512accb3 // indirect
	github.com/testcontainers/testcontainers-go/modules/compose v0.40.0 // indirect
	github.com/tetratelabs/wazero v1.12.0 // indirect
	github.com/tevino/abool v1.2.0 // indirect
	github.com/thales-e-security/pool v0.0.2 // indirect
	github.com/theupdateframework/notary v0.7.0 // indirect
	github.com/thoas/go-funk v0.9.3 // indirect
	github.com/tidwall/jsonc v0.3.2 // indirect
	github.com/tidwall/match v1.1.1 // indirect
	github.com/tidwall/pretty v1.2.1 // indirect
	github.com/tiendc/go-deepcopy v1.7.1 // indirect
	github.com/tilt-dev/fsnotify v1.4.8-0.20220602155310-fff9c274a375 // indirect
	github.com/timewasted/linode v0.0.0-20160829202747-37e84520dcf7 // indirect
	github.com/titanous/rocacheck v0.0.0-20171023193734-afe73141d399 // indirect
	github.com/tj/assert v0.0.3 // indirect
	github.com/tj/go-elastic v0.0.0-20171221160941-36157cbbebc2 // indirect
	github.com/tj/go-kinesis v0.0.0-20171128231115-08b17f58cb1b // indirect
	github.com/tj/go-spin v1.1.0 // indirect
	github.com/tjfoc/gmsm v1.4.1 // indirect
	github.com/tklauser/go-sysconf v0.3.16 // indirect
	github.com/tklauser/numcpus v0.11.0 // indirect
	github.com/tmc/grpc-websocket-proxy v0.0.0-20220101234140-673ab2c3ae75 // indirect
	github.com/tmc/scp v0.0.0-20170824174625-f7b48647feef // indirect
	github.com/tmthrgd/go-hex v0.0.0-20190904060850-447a3041c3bc // indirect
	github.com/tommy-muehle/go-mnd v1.3.0 // indirect
	github.com/tonistiigi/dchapes-mode v0.0.0-20250318174251-73d941a28323 // indirect
	github.com/tonistiigi/fsutil v0.0.0-20250605211040-586307ad452f // indirect
	github.com/tonistiigi/go-actions-cache v0.0.0-20250626083717-378c5ed1ddd9 // indirect
	github.com/tonistiigi/go-archvariant v1.0.0 // indirect
	github.com/tonistiigi/go-csvvalue v0.0.0-20240814133006-030d3b2625d0 // indirect
	github.com/tonistiigi/go-rosetta v0.0.0-20220804170347-3f4430f2d346 // indirect
	github.com/tonistiigi/units v0.0.0-20180711220420-6950e57a87ea // indirect
	github.com/tonistiigi/vt100 v0.0.0-20240514184818-90bafcd6abab // indirect
	github.com/toqueteos/webbrowser v1.2.0 // indirect
	github.com/transip/gotransip v5.8.2+incompatible // indirect
	github.com/ttacon/chalk v0.0.0-20160626202418-22c06c80ed31 // indirect
	github.com/tv42/httpunix v0.0.0-20191220191345-2ba4b9c3382c // indirect
	github.com/twitchyliquid64/golang-asm v0.15.1 // indirect
	github.com/tych0/go-losetup v0.0.0-20170407175016-fc9adea44124 // indirect
	github.com/u-root/u-root v7.0.0+incompatible // indirect
	github.com/u-root/uio v0.0.0-20240224005618-d2acac8f3701 // indirect
	github.com/uber-common/bark v1.3.0 // indirect
	github.com/uber-go/atomic v1.4.0 // indirect
	github.com/uber/tchannel-go v1.32.1 // indirect
	github.com/ugorji/go v1.2.7 // indirect
	github.com/uptrace/bun v1.2.17 // indirect
	github.com/uptrace/bun/dialect/mssqldialect v1.2.17 // indirect
	github.com/uptrace/bun/dialect/mysqldialect v1.2.17 // indirect
	github.com/uptrace/bun/dialect/oracledialect v1.2.17 // indirect
	github.com/uptrace/bun/dialect/pgdialect v1.2.17 // indirect
	github.com/uptrace/bun/dialect/sqlitedialect v1.2.17 // indirect
	github.com/uptrace/bun/driver/sqliteshim v1.2.17 // indirect
	github.com/uptrace/bun/extra/bundebug v1.2.17 // indirect
	github.com/urfave/negroni v1.0.0 // indirect
	github.com/valyala/bytebufferpool v1.0.0 // indirect
	github.com/valyala/fasthttp v1.69.0 // indirect
	github.com/valyala/fastrand v1.1.0 // indirect
	github.com/valyala/gozstd v1.24.0 // indirect
	github.com/valyala/histogram v1.2.0 // indirect
	github.com/valyala/tcplisten v1.0.0 // indirect
	github.com/vbatts/tar-split v0.12.1 // indirect
	github.com/vburenin/nsync v0.0.0-20160822015540-9a75d1c80410 // indirect
	github.com/vdemeester/k8s-pkg-credentialprovider v0.0.0-20200107171650-7c61ffa44238 // indirect
	github.com/vektah/dataloaden v0.3.0 // indirect
	github.com/vektah/gqlparser v1.1.2 // indirect
	github.com/vektra/mockery v1.1.2 // indirect
	github.com/vimeo/go-util v1.4.1 // indirect
	github.com/vmihailenco/tagparser v0.1.2 // indirect
	github.com/vmihailenco/tagparser/v2 v2.0.0 // indirect
	github.com/vmware-labs/yaml-jsonpath v0.3.3-0.20231026224222-6fcd98015d14 // indirect
	github.com/vmware/govmomi v0.29.0 // indirect
	github.com/vultr/govultr v1.1.1 // indirect
	github.com/vultr/govultr/v2 v2.17.2 // indirect
	github.com/wadey/gocovmerge v0.0.0-20160331181800-b5bfa59ec0ad // indirect
	github.com/wasilibs/go-pgquery v0.0.0-20250409022910-10ac41983c07 // indirect
	github.com/wasilibs/wazero-helpers v0.0.0-20240620070341-3dff1577cd52 // indirect
	github.com/willf/bitset v1.1.11 // indirect
	github.com/wlynxg/anet v0.0.5 // indirect
	github.com/wsxiaoys/terminal v0.0.0-20160513160801-0940f3fc43a0 // indirect
	github.com/x-cray/logrus-prefixed-formatter v0.5.2 // indirect
	github.com/x448/float16 v0.8.4 // indirect
	github.com/xanzy/ssh-agent v0.3.3 // indirect
	github.com/xconstruct/go-pushbullet v0.0.0-20171206132031-67759df45fbb // indirect
	github.com/xdg-go/pbkdf2 v1.0.0 // indirect
	github.com/xdg/scram v1.0.5 // indirect
	github.com/xdg/stringprep v1.0.3 // indirect
	github.com/xeipuuv/gojsonpointer v0.0.0-20190905194746-02993c407bfb // indirect
	github.com/xeipuuv/gojsonreference v0.0.0-20180127040603-bd5ef7bd5415 // indirect
	github.com/xeipuuv/gojsonschema v1.2.0 // indirect
	github.com/xhit/go-str2duration/v2 v2.1.0 // indirect
	github.com/xi2/xz v0.0.0-20171230120015-48954b6210f8 // indirect
	github.com/xiang90/probing v0.0.0-20221125231312-a49e3df8f510 // indirect
	github.com/xitongsys/parquet-go-source v0.0.0-20220315005136-aec0fe3e777c // indirect
	github.com/xjasonlyu/tun2socks/v2 v2.6.0 // indirect
	github.com/xo/terminfo v0.0.0-20220910002029-abceb7e1c41e // indirect
	github.com/xordataexchange/crypt v0.0.3-0.20170626215501-b2862e3d0a77 // indirect
	github.com/xrash/smetrics v0.0.0-20250705151800-55b8f293f342 // indirect
	github.com/xtaci/kcp-go/v5 v5.6.72 // indirect
	github.com/xtaci/smux v1.5.57 // indirect
	github.com/xtaci/tcpraw v1.2.25 // indirect
	github.com/xuri/efp v0.0.1 // indirect
	github.com/xuri/nfp v0.0.2-0.20250530014748-2ddeb826f9a9 // indirect
	github.com/xwb1989/sqlparser v0.0.0-20180606152119-120387863bf2 // indirect
	github.com/yalp/jsonpath v0.0.0-20180802001716-5cc68e5049a0 // indirect
	github.com/yashtewari/glob-intersection v0.2.0 // indirect
	github.com/ydb-platform/ydb-api-protos v0.0.0-20221215182550-667c41254584 // indirect
	github.com/yl2chen/cidranger v1.0.2 // indirect
	github.com/yookoala/gofast v0.6.0 // indirect
	github.com/yosida95/uritemplate/v3 v3.0.2 // indirect
	github.com/yosssi/ace v0.0.5 // indirect
	github.com/yosssi/gohtml v0.0.0-20201013000340-ee4748c638f4 // indirect
	github.com/youmark/pkcs8 v0.0.0-20240726163527-a2c0da244d78 // indirect
	github.com/ysmood/fetchup v0.2.3 // indirect
	github.com/ysmood/goob v0.4.0 // indirect
	github.com/ysmood/gop v0.2.0 // indirect
	github.com/ysmood/got v0.40.0 // indirect
	github.com/ysmood/gotrace v0.6.0 // indirect
	github.com/ysmood/leakless v0.9.0 // indirect
	github.com/yudai/gojsondiff v1.0.0 // indirect
	github.com/yudai/golcs v0.0.0-20170316035057-ecda9a501e82 // indirect
	github.com/yudai/pp v2.0.1+incompatible // indirect
	github.com/yuin/goldmark-emoji v1.0.5 // indirect
	github.com/yusufpapurcu/wmi v1.2.4 // indirect
	github.com/yvasiyarov/go-metrics v0.0.0-20140926110328-57bccd1ccd43 // indirect
	github.com/yvasiyarov/gorelic v0.0.0-20141212073537-a9bba5b9ab50 // indirect
	github.com/yvasiyarov/newrelic_platform_go v0.0.0-20140908184405-b21fdbd4370f // indirect
	github.com/zalando/go-keyring v0.2.4 // indirect
	github.com/zclconf/go-cty-debug v0.0.0-20240509010212-0d6042c53940 // indirect
	github.com/zeebo/assert v1.3.1 // indirect
	github.com/zeebo/blake3 v0.2.4 // indirect
	github.com/zeebo/errs v1.4.0 // indirect
	github.com/zenazn/goji v1.0.1 // indirect
	github.com/zimmski/go-tool v0.0.0-20150119110811-2dfdc9ac8439 // indirect
	github.com/zimmski/osutil v0.0.0-20190128123334-0d0b3ca231ac // indirect
	github.com/zmap/zcrypto v0.0.0-20230310154051-c8b263fd8300 // indirect
	github.com/zmap/zlint/v3 v3.6.0-rc1 // indirect
	gitlab.com/nvidia/cloud-native/go-nvlib v0.0.0-20230209143738-95328d8c4438 // indirect
	go.einride.tech/pid v0.1.3 // indirect
	go.etcd.io/etcd/client/v2 v2.305.21 // indirect
	go.etcd.io/etcd/client/v3 v3.7.0 // indirect
	go.etcd.io/etcd/etcdctl/v3 v3.5.8 // indirect
	go.etcd.io/etcd/etcdutl/v3 v3.5.8 // indirect
	go.etcd.io/etcd/pkg/v3 v3.7.0 // indirect
	go.etcd.io/etcd/tests/v3 v3.5.8 // indirect
	go.etcd.io/etcd/v3 v3.5.8 // indirect
	go.etcd.io/gofail v0.2.0 // indirect
	go.lsp.dev/pkg v0.0.0-20210717090340-384b27a52fb2 // indirect
	go.opentelemetry.io/auto/sdk v1.2.1 // indirect
	go.opentelemetry.io/collector/model v0.50.0 // indirect
	go.opentelemetry.io/contrib/config v0.14.0 // indirect
	go.opentelemetry.io/contrib/detectors/aws/ec2 v1.38.0 // indirect
	go.opentelemetry.io/contrib/detectors/gcp v1.45.0 // indirect
	go.opentelemetry.io/contrib/otelconf v0.21.0 // indirect
	go.opentelemetry.io/contrib/processors/baggagecopy v0.16.0 // indirect
	go.opentelemetry.io/contrib/propagators/autoprop v0.66.0 // indirect
	go.opentelemetry.io/contrib/propagators/aws v1.42.0 // indirect
	go.opentelemetry.io/contrib/propagators/ot v1.41.0 // indirect
	go.opentelemetry.io/contrib/zpages v0.63.0 // indirect
	go.opentelemetry.io/proto/slim/otlp v1.9.0 // indirect
	go.opentelemetry.io/proto/slim/otlp/collector/profiles/v1development v0.2.0 // indirect
	go.opentelemetry.io/proto/slim/otlp/profiles/v1development v0.2.0 // indirect
	go.step.sm/linkedca v0.20.1 // indirect
	go.temporal.io/version v0.3.0 // indirect
	go.uber.org/dig v1.19.0 // indirect
	go.uber.org/tools v0.0.0-20190618225709-2cfd321de3ee // indirect
	go.yaml.in/yaml/v2 v2.4.4 // indirect
	go4.org/intern v0.0.0-20220617035311-6925f38cc365 // indirect
	go4.org/unsafe/assume-no-moving-gc v0.0.0-20231121144256-b99613f794b6 // indirect
	golang.org/x/exp/shiny v0.0.0-20241009180824-f66d83c29e7c // indirect
	golang.org/x/exp/typeparams v0.0.0-20260611194520-c48552f49976 // indirect
	golang.org/x/lint v0.0.0-20241112194109-818c5a804067 // indirect
	golang.org/x/mobile v0.0.0-20231127183840-76ac6878050a // indirect
	golang.org/x/perf v0.0.0-20250813145418-2f7363a06fe1 // indirect
	golang.org/x/telemetry v0.0.0-20261009151841-97e8ea77aa2a // indirect
	golang.org/x/vuln v1.3.0 // indirect
	golang.zx2c4.com/wintun v0.0.0-20230126152724-0fa3db229ce2 // indirect
	golang.zx2c4.com/wireguard v0.0.0-20250521234502-f333402bd9cb // indirect
	golang.zx2c4.com/wireguard/windows v0.5.3 // indirect
	gonum.org/v1/netlib v0.0.0-20230729102104-8b8060e7531f // indirect
	gonum.org/v1/plot v0.15.2 // indirect
	google.golang.org/appengine v1.6.8 // indirect
	google.golang.org/cloud v0.0.0-20151119220103-975617b05ea8 // indirect
	google.golang.org/genproto/googleapis/bytestream v0.0.0-20261005182115-fad411399dd8 // indirect
	gopkg.in/Acconut/lockfile.v1 v1.1.0 // indirect
	gopkg.in/DataDog/dd-trace-go.v1 v1.74.7-rc.1 // indirect
	gopkg.in/Knetic/govaluate.v3 v3.0.0 // indirect
	gopkg.in/airbrake/gobrake.v2 v2.0.9 // indirect
	gopkg.in/alecthomas/kingpin.v2 v2.2.6 // indirect
	gopkg.in/alexcesaro/quotedprintable.v3 v3.0.0-20150716171945-2caba252f4dc // indirect
	gopkg.in/asn1-ber.v1 v1.0.0-20181015200546-f715ec2f112d // indirect
	gopkg.in/cenkalti/backoff.v1 v1.1.0 // indirect
	gopkg.in/cheggaaa/pb.v1 v1.0.28 // indirect
	gopkg.in/dnaeon/go-vcr.v4 v4.0.6 // indirect
	gopkg.in/dutchcoders/goftp.v1 v1.0.0-20170301105846-ed59a591ce14 // indirect
	gopkg.in/errgo.v2 v2.1.0 // indirect
	gopkg.in/evanphx/json-patch.v4 v4.13.0 // indirect
	gopkg.in/fsnotify.v1 v1.4.7 // indirect
	gopkg.in/fsnotify/fsnotify.v1 v1.4.7 // indirect
	gopkg.in/gcfg.v1 v1.2.3 // indirect
	gopkg.in/gemnasium/logrus-airbrake-hook.v2 v2.1.2 // indirect
	gopkg.in/go-jose/go-jose.v2 v2.6.3 // indirect
	gopkg.in/go-playground/assert.v1 v1.2.1 // indirect
	gopkg.in/go-playground/validator.v8 v8.18.2 // indirect
	gopkg.in/go-playground/validator.v9 v9.31.0 // indirect
	gopkg.in/godo.v1 v1.4.5 // indirect
	gopkg.in/godo.v2 v2.0.9 // indirect
	gopkg.in/h2non/gock.v1 v1.1.2 // indirect
	gopkg.in/inconshreveable/log15.v2 v2.0.0-20200109203555-b30bc20e4fd1 // indirect
	gopkg.in/jcmturner/aescts.v1 v1.0.1 // indirect
	gopkg.in/jcmturner/dnsutils.v1 v1.0.1 // indirect
	gopkg.in/jcmturner/goidentity.v3 v3.0.0 // indirect
	gopkg.in/jcmturner/gokrb5.v6 v6.1.1 // indirect
	gopkg.in/jcmturner/gokrb5.v7 v7.5.0 // indirect
	gopkg.in/jcmturner/rpc.v1 v1.1.0 // indirect
	gopkg.in/mail.v2 v2.3.1 // indirect
	gopkg.in/mgo.v2 v2.0.0-20190816093944-a6b53ec6cb22 // indirect
	gopkg.in/ns1/ns1-go.v2 v2.6.5 // indirect
	gopkg.in/resty.v1 v1.12.0 // indirect
	gopkg.in/src-d/go-billy.v4 v4.3.2 // indirect
	gopkg.in/src-d/go-git-fixtures.v3 v3.5.0 // indirect
	gopkg.in/src-d/go-git.v4 v4.13.1 // indirect
	gopkg.in/tomb.v1 v1.0.0-20141024135613-dd632973f1e7 // indirect
	gopkg.in/tomb.v2 v2.0.0-20161208151619-d5d1b5820637 // indirect
	gopkg.in/validator.v2 v2.0.1 // indirect
	gopkg.in/vmihailenco/msgpack.v2 v2.9.2 // indirect
	gopkg.in/warnings.v0 v0.1.2 // indirect
	gopkg.in/yaml.v1 v1.0.0-20140924161607-9f9df34309c0 // indirect
	gotest.tools v2.2.0+incompatible // indirect
	gotest.tools/gotestsum v1.13.0 // indirect
	gotest.tools/v3 v3.5.2 // indirect
	gvisor.dev/gvisor v0.0.0-20250523182742-eede7a881b20 // indirect
	howett.net/plist v1.0.1 // indirect
	k8s.io/cloud-provider v0.26.1 // indirect
	k8s.io/cluster-bootstrap v0.26.1 // indirect
	k8s.io/code-generator v0.37.2 // indirect
	k8s.io/controller-manager v0.26.2-rc.0 // indirect
	k8s.io/csi-translation-lib v0.26.1 // indirect
	k8s.io/dynamic-resource-allocation v0.26.1 // indirect
	k8s.io/gengo v0.0.0-20220913193501-391367153a38 // indirect
	k8s.io/gengo/v2 v2.0.0-20260408192533-25e2208e0dc3 // indirect
	k8s.io/klog v1.0.0 // indirect
	k8s.io/kms v0.37.2 // indirect
	k8s.io/kube-controller-manager v0.26.1 // indirect
	k8s.io/kube-proxy v0.26.1 // indirect
	k8s.io/kube-scheduler v0.26.1 // indirect
	k8s.io/kubectl v0.34.1 // indirect
	k8s.io/legacy-cloud-providers v0.26.1 // indirect
	k8s.io/mount-utils v0.26.2-rc.0 // indirect
	k8s.io/pod-security-admission v0.26.1 // indirect
	k8s.io/sample-apiserver v0.26.1 // indirect
	k8s.io/streaming v0.37.2 // indirect
	kernel.org/pub/linux/libs/security/libcap/cap v1.2.77 // indirect
	kernel.org/pub/linux/libs/security/libcap/psx v1.2.77 // indirect
	lukechampine.com/uint128 v1.3.0 // indirect
	modernc.org/cc v1.0.1 // indirect
	modernc.org/cc/v3 v3.41.0 // indirect
	modernc.org/cc/v4 v4.27.1 // indirect
	modernc.org/ccgo/v3 v3.17.0 // indirect
	modernc.org/ccgo/v4 v4.30.2 // indirect
	modernc.org/fileutil v1.3.40 // indirect
	modernc.org/gc/v2 v2.6.5 // indirect
	modernc.org/gc/v3 v3.1.2 // indirect
	modernc.org/golex v1.1.0 // indirect
	modernc.org/httpfs v1.0.6 // indirect
	modernc.org/lex v1.1.1 // indirect
	modernc.org/lexer v1.0.5 // indirect
	modernc.org/libc v1.68.0 // indirect
	modernc.org/mathutil v1.7.1 // indirect
	modernc.org/memory v1.11.0 // indirect
	modernc.org/opt v0.1.4 // indirect
	modernc.org/sortutil v1.2.1 // indirect
	modernc.org/sqlite v1.46.1 // indirect
	modernc.org/strutil v1.2.1 // indirect
	modernc.org/tcl v1.15.2 // indirect
	modernc.org/token v1.1.0 // indirect
	modernc.org/xc v1.0.1 // indirect
	modernc.org/z v1.7.3 // indirect
	moul.io/http2curl/v2 v2.3.0 // indirect
	oras.land/oras-go v1.2.5 // indirect
	osv.dev/bindings/go v0.0.0-20251029235023-a02c549eeac2 // indirect
	pack.ag/amqp v0.12.5 // indirect
	pgregory.net/rapid v1.3.0 // indirect
	resenje.org/singleflight v0.4.3 // indirect
	rsc.io/binaryregexp v0.2.0 // indirect
	rsc.io/letsencrypt v0.0.3 // indirect
	rsc.io/pdf v0.1.1 // indirect
	rsc.io/qr v0.2.0 // indirect
	rsc.io/quote/v3 v3.1.0 // indirect
	rsc.io/sampler v1.99.99 // indirect
	sigs.k8s.io/apiserver-network-proxy/konnectivity-client v0.36.0 // indirect
	sigs.k8s.io/controller-tools v0.16.0 // indirect
	sigs.k8s.io/gateway-api v0.6.2 // indirect
	sigs.k8s.io/json v0.0.0-20250730193827-2d320260d730 // indirect
	sigs.k8s.io/knftables v0.0.18 // indirect
	sigs.k8s.io/mcs-api v0.3.0 // indirect
	sigs.k8s.io/randfill v1.0.0 // indirect
	sigs.k8s.io/structured-merge-diff v1.0.2 // indirect
	sigs.k8s.io/structured-merge-diff/v4 v4.7.0 // indirect
	sigs.k8s.io/testing_frameworks v0.1.2 // indirect
	sourcegraph.com/sourcegraph/appdash v0.0.0-20211028080628-e2786a622600 // indirect
	sourcegraph.com/sourcegraph/appdash-data v0.0.0-20151005221446-73f23eafcf67 // indirect
	tags.cncf.io/container-device-interface v1.0.1 // indirect
	www.velocidex.com/golang/go-ntfs v0.2.0 // indirect
	www.velocidex.com/golang/regparser v0.0.0-20250203141505-31e704a67ef7 // indirect
)

// https://st.yandex-team.ru/DEVTOOLSSUPPORT-57845
exclude github.com/keybase/go.dbus v0.0.0-20220506165403-5aa21ea2c23a

exclude github.com/knadh/koanf/providers/confmap v1.0.0

// Force imports of github.com/docker/docker/api/... onto monolithic github.com/docker/docker:
// tagged github.com/docker/docker/api/* on proxy declare module github.com/moby/moby/api (broken).
exclude (
	github.com/docker/docker/api v1.52.0-alpha.0
	github.com/docker/docker/api v1.52.0-alpha.1
	github.com/docker/docker/api v1.52.0-beta.0
	github.com/docker/docker/api v1.52.0-beta.1
	github.com/docker/docker/api v1.52.0-beta.2
	github.com/docker/docker/api v1.52.0-beta.3
	github.com/docker/docker/api v1.52.0-beta.4
	github.com/docker/docker/api v1.52.0-rc.1
	github.com/docker/docker/api v1.52.0
	github.com/docker/docker/api v1.53.0-rc.1
	github.com/docker/docker/api v1.53.0-rc.2
	github.com/docker/docker/api v1.53.0
	github.com/docker/docker/api v1.54.0-rc.1
	github.com/docker/docker/api v1.54.0
	github.com/docker/docker/api v1.54.1
	github.com/docker/docker/api v1.54.2
)

// Yo's OpenTelemetry package scan picks up this legacy transitive test helper,
// which imports packages removed from the supported OpenTelemetry versions.
exclude go.opentelemetry.io/otel/oteltest v0.20.0

replace github.com/insomniacslk/dhcp => github.com/insomniacslk/dhcp v0.0.0-20210120172423-cc9239ac6294

// yo: update cloud.google.com/go/pubsub v1.30.0 => v1.32.0
// yo: failed to generate ya.make files for module "cloud.google.com/go/pubsub": cannot query module due to -mod=vendor
// (Go version in go.mod is at least 1.14 and vendor directory exists.)
replace cloud.google.com/go/pubsub => cloud.google.com/go/pubsub v1.30.0

replace go.temporal.io/api => go.temporal.io/api v1.53.0

replace go.temporal.io/sdk => go.temporal.io/sdk v1.36.0

replace go.temporal.io/server => go.temporal.io/server v1.29.6

// keep arcadia own patched version
replace github.com/uber-go/tally/v4 => github.com/uber-go/tally/v4 v4.1.17-0.20240412215630-22fe011f5ff0

// https://st.yandex-team.ru/TM-7347
replace github.com/jackc/pgtype => github.com/jackc/pgtype v1.12.0

replace github.com/aws/aws-sdk-go => github.com/aws/aws-sdk-go v1.46.7

replace github.com/confluentinc/confluent-kafka-go/v2 => github.com/confluentinc/confluent-kafka-go/v2 v2.1.1

replace gopkg.in/DataDog/dd-trace-go.v1 => gopkg.in/DataDog/dd-trace-go.v1 v1.62.0

replace k8s.io/api => k8s.io/api v0.37.2

replace k8s.io/apiextensions-apiserver => k8s.io/apiextensions-apiserver v0.37.2

replace k8s.io/apimachinery => k8s.io/apimachinery v0.37.2

replace k8s.io/apiserver => k8s.io/apiserver v0.37.2

replace k8s.io/kms => k8s.io/kms v0.37.2

replace k8s.io/cli-runtime => k8s.io/cli-runtime v0.31.6

replace k8s.io/client-go => k8s.io/client-go v0.37.2

replace k8s.io/cloud-provider => k8s.io/cloud-provider v0.26.1

replace k8s.io/cluster-bootstrap => k8s.io/cluster-bootstrap v0.26.1

replace k8s.io/code-generator => k8s.io/code-generator v0.26.1

replace k8s.io/component-base => k8s.io/component-base v0.37.2

replace k8s.io/streaming => k8s.io/streaming v0.37.2

replace go.etcd.io/etcd/api/v3 => go.etcd.io/etcd/api/v3 v3.6.5

replace go.etcd.io/etcd/client/pkg/v3 => go.etcd.io/etcd/client/pkg/v3 v3.6.5

replace go.etcd.io/etcd/client/v3 => go.etcd.io/etcd/client/v3 v3.6.5

replace go.etcd.io/etcd/pkg/v3 => go.etcd.io/etcd/pkg/v3 v3.6.5

replace go.etcd.io/etcd/server/v3 => go.etcd.io/etcd/server/v3 v3.6.5

replace go.etcd.io/raft/v3 => go.etcd.io/raft/v3 v3.6.0

replace github.com/google/cel-go => github.com/google/cel-go v0.26.1

replace go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp => go.opentelemetry.io/contrib/instrumentation/net/http/otelhttp v0.67.0

replace k8s.io/cri-api => k8s.io/cri-api v0.23.5

replace k8s.io/csi-translation-lib => k8s.io/csi-translation-lib v0.26.1

replace k8s.io/dynamic-resource-allocation => k8s.io/dynamic-resource-allocation v0.26.1

replace k8s.io/kube-aggregator => k8s.io/kube-aggregator v0.37.2

replace k8s.io/kube-controller-manager => k8s.io/kube-controller-manager v0.26.1

replace k8s.io/kube-proxy => k8s.io/kube-proxy v0.26.1

replace k8s.io/kube-scheduler => k8s.io/kube-scheduler v0.26.1

replace k8s.io/kubelet => k8s.io/kubelet v0.36.3

replace k8s.io/legacy-cloud-providers => k8s.io/legacy-cloud-providers v0.26.1

replace k8s.io/mount-utils => k8s.io/mount-utils v0.26.2-rc.0

replace k8s.io/pod-security-admission => k8s.io/pod-security-admission v0.26.1

replace k8s.io/sample-apiserver => k8s.io/sample-apiserver v0.26.1

// https://github.com/temporalio/features/blob/main/go.mod#L9 requires v1.0.0 which hasn't been released yet, so we replace for now
replace github.com/temporalio/features => github.com/temporalio/features v0.0.0-20231218231852-27c681667dae

replace github.com/temporalio/features/features => github.com/temporalio/features/features v0.0.0-20231218231852-27c681667dae

replace github.com/temporalio/features/harness/go => github.com/temporalio/features/harness/go v0.0.0-20231218231852-27c681667dae

replace github.com/temporalio/omes => github.com/temporalio/omes v0.0.0-20240701113332-211647aa9dae

replace github.com/aleroyer/rsyslog_exporter => github.com/prometheus-community/rsyslog_exporter v1.1.0

replace github.com/prometheus/common => github.com/prometheus/common v0.66.1

replace github.com/prometheus/client_golang => github.com/prometheus/client_golang v1.23.2

replace github.com/prometheus/client_model => github.com/prometheus/client_model v0.6.1

replace github.com/distribution/reference => github.com/distribution/reference v0.5.0

replace github.com/jackc/pgconn => github.com/jackc/pgconn v1.14.3

replace github.com/jackc/pgproto3/v2 => github.com/jackc/pgproto3/v2 v2.3.3

replace github.com/mattn/go-sqlite3 => github.com/mattn/go-sqlite3 v1.14.24

// https://st.yandex-team.ru/CONTRIB-3687
replace github.com/docker/docker => github.com/docker/docker v28.2.2+incompatible

// Docker v28.2.2 still uses sockets.DialPipe, removed in go-connections v0.7.0.
replace github.com/docker/go-connections v0.7.0 => github.com/docker/go-connections v0.6.0

replace github.com/docker/cli => github.com/docker/cli v25.0.4+incompatible

replace github.com/testcontainers/testcontainers-go => github.com/testcontainers/testcontainers-go v0.32.0

// Keep the existing Gin version for current middleware consumers.
replace github.com/gin-gonic/gin v1.12.0 => github.com/gin-gonic/gin v1.10.1

replace github.com/grpc-ecosystem/go-grpc-middleware/v2 => github.com/grpc-ecosystem/go-grpc-middleware/v2 v2.2.0

replace github.com/vertica/vertica-sql-go => github.com/vertica/vertica-sql-go v1.2.2

replace sigs.k8s.io/controller-runtime => sigs.k8s.io/controller-runtime v0.25.2

replace buf.build/gen/go/bufbuild/protovalidate/protocolbuffers/go => buf.build/gen/go/bufbuild/protovalidate/protocolbuffers/go v1.36.4-20250130201111-63bb56e20495.1

replace github.com/bufbuild/protoyaml-go => buf.build/go/protoyaml v0.3.2

replace golang.org/x/sync => golang.org/x/sync v0.15.0

replace github.com/stretchr/testify => github.com/stretchr/testify v1.10.0

replace go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc => go.opentelemetry.io/contrib/instrumentation/google.golang.org/grpc/otelgrpc v0.60.0

replace github.com/moby/buildkit => github.com/moby/buildkit v0.23.2

// Keep the Arcadia trunk version of the shared Moby user package.
replace github.com/moby/sys/user v0.4.1 => github.com/moby/sys/user v0.4.0

replace github.com/google/go-tpm-tools => github.com/google/go-tpm-tools v0.4.2

replace go.opentelemetry.io/collector/config/configtls => go.opentelemetry.io/collector/config/configtls v1.31.0

replace go.opentelemetry.io/otel/exporters/prometheus => go.opentelemetry.io/otel/exporters/prometheus v0.63.0

replace github.com/jarcoal/httpmock => github.com/jarcoal/httpmock v1.3.1

replace github.com/google/gnostic-models => github.com/google/gnostic-models v0.7.0

replace k8s.io/kube-openapi => k8s.io/kube-openapi v0.0.0-20260721132016-d427ff9ee9ad

replace k8s.io/kubectl => k8s.io/kubectl v0.26.0

replace github.com/go-resty/resty/v2 => github.com/go-resty/resty/v2 v2.16.3

// The stable log API changed Record attributes and is incompatible with the
// existing SDK and log bridges. Keep the matching pre-stable API until those
// consumers can migrate together.
replace go.opentelemetry.io/otel/log v1.47.0 => go.opentelemetry.io/otel/log v0.19.0

// DIRECT-357193: api-linter v2.4.1 works with the existing Cloud modules.
replace cloud.google.com/go/iam v1.15.1 => cloud.google.com/go/iam v1.14.0

replace cloud.google.com/go/longrunning v1.4.1 => cloud.google.com/go/longrunning v1.3.0

// Keep the root genproto revision that still exports the Compute aliases
// required by the Arcadia vendor policy. The API and RPC submodules retain
// their independently selected versions.
replace google.golang.org/genproto v0.0.0-20261026165753-2ffab32bce7e => google.golang.org/genproto v0.0.0-20260319201613-d00831a3d3e7

// Workaround weird go.mod shipped with k8s.io submodules.
// For the reasoning see
// https://suraj.io/post/2021/05/k8s-import/
//
// The list was generated automatically with the following script:
// https://github.com/kubernetes/kubernetes/issues/79384#issuecomment-521493597
//
// You can also use the following command:
// ya grep --remote -f='vendor/k8s.io/.*/go.mod' 'v0.0.0$' | cut -d : -f 3 | sort | uniq
