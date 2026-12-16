IF (NOT OPENSOURCE)
    RECURSE(
        yandex-specific/test
        yandex-specific/testdata
    )
ENDIF()

GO_LIBRARY()

RESOURCE(
    perforator/internal/linguist/jvm/cheatsheets/jdk17.txtpb jvm-cheatsheets/jdk17.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk21.txtpb jvm-cheatsheets/jdk21.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk21-0-4.txtpb jvm-cheatsheets/jdk21-0-4.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk23.txtpb jvm-cheatsheets/jdk23.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk24.txtpb jvm-cheatsheets/jdk24.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk25.txtpb jvm-cheatsheets/jdk25.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk25-0-5.txtpb jvm-cheatsheets/jdk25-0-5.txtpb
    perforator/internal/linguist/jvm/cheatsheets/jdk26.txtpb jvm-cheatsheets/jdk26.txtpb
)

ALL_GO_SRCS()

END()

RECURSE(
    tests
    tool
)
