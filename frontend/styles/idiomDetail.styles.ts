import { COLORS } from "@/constants/theme";
import { StyleSheet, Dimensions } from "react-native";

const { width, height } = Dimensions.get("window");

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.lighter,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    padding: 20
  },
  chipLanguage: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.lighter,
    borderWidth: 1.5
  },
  chipLanguageText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
  },
  chipVerified: {
    borderColor: COLORS.verifiedOut,
    backgroundColor: COLORS.verified,
    borderWidth: 1.5
  },
  chipVerifiedText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
  },
  onSubmitSeparationBar: {
    top: '4%',
    backgroundColor: COLORS.primary,
    width: '80%',
    height: 1.5,
    borderRadius: 100,
    alignSelf: 'center'
  },
  chipContextPhrases: {
    borderColor: COLORS.lighter,
    backgroundColor: COLORS.primary,
    borderWidth: 1.5
  },
  chipContextPhrasesText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.cards,
  },
  partText: {
    fontFamily: 'ABeeZee-Medium'
  },
  highlightedText: {
    fontFamily: 'ABeeZee-Italic',
    color: COLORS.primary,
    fontSize: 18
  },
  idiomText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.secondary,
    left: '2%'
  },
  translationText: {
    fontFamily: 'ABeeZee-Medium',
    color: COLORS.primary,
    left: '2%'
  },
  examplesView: {
    marginBottom: 10,
    flexDirection: 'row',
    paddingTop: 5
  },
  examplePhraseSourceLanguage: {
    color: COLORS.secondary
  },
  examplePhraseTargetLanguage: {
    paddingTop: 10,
    color: COLORS.secondary
  }
});
