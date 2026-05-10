
import { useSignIn } from '@clerk/expo'
import { type Href, Link, useRouter } from 'expo-router'
import React, {useState} from 'react'
import {Image, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native'
import {icons, images} from "@/constants";
import InputField from "@/components/InputField";
import CustomButton from "@/components/CustomButton";
import OAuth from "@/components/OAuth";
import {ReactNativeModal} from "react-native-modal";

const SignIn=() => {
    const { signIn, errors, fetchStatus } = useSignIn()
    const router = useRouter()

    const [emailAddress, setEmailAddress] = React.useState('')
    const [password, setPassword] = React.useState('')
    const [code, setCode] = React.useState('')
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [verification, setVerification] = useState({state: "default"})


    const handleSubmit = async () => {
        const { error } = await signIn.password({
            emailAddress,
            password,
        })
        if (error) {
            console.error(JSON.stringify(error, null, 2))
            return
        }

        if (signIn.status === 'complete') {
            await signIn.finalize({
                navigate: ({ session, decorateUrl }) => {
                    if (session?.currentTask) {
                        // Handle pending session tasks
                        // See https://clerk.com/docs/guides/development/custom-flows/authentication/session-tasks
                        console.log(session?.currentTask)
                        return
                    }

                    const url = decorateUrl('/(root)/(tabs)/home')
                    if (url.startsWith('http')) {
                        window.location.href = url
                    } else {
                        router.push(url as Href)
                    }
                },
            })
        } else if (signIn.status === 'needs_second_factor') {
            // See https://clerk.com/docs/guides/development/custom-flows/authentication/multi-factor-authentication
            const emailCodeFactor = signIn.supportedSecondFactors.find(
                (factor) => factor.strategy === 'email_code',
            )

            if (emailCodeFactor) {
                await signIn.mfa.sendEmailCode()
            }
            setVerification({state: 'Pending'});

        } else if (signIn.status === 'needs_client_trust') {
            // For other second factor strategies,
            // see https://clerk.com/docs/guides/development/custom-flows/authentication/client-trust
            const emailCodeFactor = signIn.supportedSecondFactors.find(
                (factor) => factor.strategy === 'email_code',
            )

            if (emailCodeFactor) {
                await signIn.mfa.sendEmailCode()
            }
            setVerification({state: 'Pending'});
        } else {
            // Check why the sign-in is not complete
            console.error('Sign-in attempt not complete:', signIn)
        }
    }

    const handleVerify = async () => {
        await signIn.mfa.verifyEmailCode({ code })

        if (signIn.status === 'complete') {
            await signIn.finalize({
                navigate: ({ session, decorateUrl }) => {
                    if (session?.currentTask) {
                        // Handle pending session tasks
                        // See https://clerk.com/docs/guides/development/custom-flows/authentication/session-tasks
                        console.log(session?.currentTask)
                        return
                    }

                    const url = decorateUrl('/(root)/(tabs)/home')
                    setVerification({state: 'success'})
                    if (url.startsWith('http')) {
                        window.location.href = url
                    } else {
                        router.push(url as Href)
                    }
                },
            })
        } else {
            // Check why the sign-in is not complete
            console.error('Sign-in attempt not complete:', signIn)
        }
    }


    return (
            <ScrollView className="flex-1 bg-white">
                <View className="flex-1 bg-white">
                    <View className="relative w-full h-[250px]">
                        <Image source={images.signUpCar} className="z-0 w-full h-[250px]" />
                        <Text className="text-2xl text-black font-JakartaSemiBold absolute bottom-5 left-5">
                            Welcome back 👋

                        </Text>
                    </View>
                    <View className="p-5">

                        <InputField
                            label="Email"
                            placeholder="Enter email"
                            autoCapitalize="none"
                            icon={icons.email}
                            textContentType="emailAddress"
                            keyboardType="email-address"
                            value={emailAddress}
                            onChangeText={(emailAddress) => setEmailAddress(emailAddress)}
                        />
                        <InputField
                            label="Password"
                            placeholder="Enter password"
                            icon={icons.lock}
                            secureTextEntry={true}
                            textContentType="password"
                            value={password}
                            onChangeText={(password) => setPassword(password)}
                        />
                        {errors.fields.password && (
                            <Text className="text-red-500 text-sm mt-1">{errors.fields.password.message}</Text>
                        )}



                        <CustomButton

                            onPress={handleSubmit}
                            title="Sign In"
                            className="mt-6"
                        />


                        <OAuth />
                        <Link
                            href="/sign-up"
                            className="text-lg text-center text-general-200 mt-10"
                        >
                            Don't have an account?{" "}
                            <Text className="text-primary-500">Sign Up</Text>
                        </Link>
                    </View>

                </View>
                <ReactNativeModal isVisible={verification.state === "Pending"}
                                  onModalHide={() => {
                                      if (verification.state === "success") {
                                          setShowSuccessModal(true);
                                      }
                                  }}>
                    <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
                        <Text className="font-JakartaExtraBold text-2xl mb-2">
                            Verification
                        </Text>
                        <Text className="font-Jakarta mb-5">
                            We've sent a verification code to {emailAddress}.
                        </Text>

                        <InputField
                            label="Code"
                            icon={icons.lock}
                            placeholder={"12345"}
                            value={code}
                            keyboardType="numeric"
                            onChangeText={(code) =>
                                setCode(code)
                            }
                        />

                        {errors.fields.code && (
                            <Text className="text-red-500 text-sm mt-1">{errors.fields.code.message}</Text>
                        )}

                        <CustomButton
                            title="Verify Email"
                            onPress={handleVerify}
                            className="mt-5 bg-success-500"
                        />

                        <CustomButton
                            title="Need a new code?"
                            onPress={() => signIn.mfa.sendEmailCode()}
                            className="mt-5 bg-success-500"
                        />



                    </View>
                </ReactNativeModal>
                <ReactNativeModal isVisible={showSuccessModal}>
                    <View className="bg-white px-7 py-9 rounded-2xl min-h-[300px]">
                        <Image
                            source={images.check}
                            className="w-[110px] h-[110px] mx-auto my-5"
                        />
                        <Text className="text-3xl font-JakartaBold text-center">
                            Verified
                        </Text>
                        <Text className="text-base text-gray-400 font-Jakarta text-center mt-2">
                            You have successfully verified your account.
                        </Text>
                        <CustomButton
                            title="Browse Home"
                            onPress={() => router.push(`/(root)/(tabs)/home`)}
                            className="mt-5"
                        />
                    </View>
                </ReactNativeModal>


            </ScrollView>

        )


}

export default SignIn

