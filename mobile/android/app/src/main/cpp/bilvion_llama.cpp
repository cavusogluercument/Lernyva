#include <jni.h>
#include "llama.h"
#include <algorithm>
#include <cstdint>
#include <memory>
#include <mutex>
#include <stdexcept>
#include <string>
#include <vector>

namespace {
std::once_flag init_flag;
std::mutex generation_lock;

void initialize() {
    std::call_once(init_flag, [] {
        // Never write prompts, token text or model paths to logcat.
        llama_log_set([](enum ggml_log_level, const char *, void *) {}, nullptr);
        llama_backend_init();
    });
}

std::string bytes(JNIEnv *env, jbyteArray input, int max_bytes) {
    if (!input) throw std::runtime_error("INVALID_INPUT");
    const jsize n = env->GetArrayLength(input);
    if (n <= 0 || n > max_bytes) throw std::runtime_error("INVALID_INPUT");
    std::string data(static_cast<size_t>(n), '\0');
    env->GetByteArrayRegion(input, 0, n, reinterpret_cast<jbyte *>(data.data()));
    if (env->ExceptionCheck() || data.find('\0') != std::string::npos)
        throw std::runtime_error("INVALID_INPUT");
    return data;
}

void set_batch(llama_batch_ext * batch, const llama_token * tokens, int count, llama_pos pos) {
    llama_batch_ext_clear(batch);
    for (int i = 0; i < count; ++i) {
        const auto idx = llama_batch_ext_add_token(batch, 0, tokens[i]);
        const llama_pos p = pos + i;
        if (idx < 0 || !llama_batch_ext_set_pos(batch, idx, &p))
            throw std::runtime_error("DECODE_FAILED");
    }
    if (!llama_batch_ext_set_output_logits(batch, count - 1, true))
        throw std::runtime_error("DECODE_FAILED");
}

std::string generate(const std::string & path, const std::string & prompt, int max_tokens, int threads) {
    std::lock_guard<std::mutex> lock(generation_lock);
    initialize();
    if (max_tokens < 1 || max_tokens > 1024 || threads < 1 || threads > 4)
        throw std::runtime_error("INVALID_INPUT");

    auto mp = llama_model_default_params();
    mp.n_gpu_layers = 0;
    std::unique_ptr<llama_model, decltype(&llama_model_free)> model(
        llama_model_load_from_file(path.c_str(), mp), llama_model_free);
    if (!model || llama_model_has_encoder(model.get())) throw std::runtime_error("MODEL_LOAD_FAILED");
    const auto * vocab = llama_model_get_vocab(model.get());
    const char * tmpl = llama_model_chat_template(model.get(), nullptr);
    if (!vocab || !tmpl) throw std::runtime_error("MODEL_TEMPLATE_UNSUPPORTED");

    const llama_chat_message msg = {"user", prompt.c_str()};
    const int required = llama_chat_apply_template(tmpl, &msg, 1, true, nullptr, 0);
    if (required <= 0 || required > 65536) throw std::runtime_error("MODEL_TEMPLATE_UNSUPPORTED");
    std::vector<char> formatted(static_cast<size_t>(required) + 1);
    const int formatted_size = llama_chat_apply_template(tmpl, &msg, 1, true,
        formatted.data(), static_cast<int32_t>(formatted.size()));
    if (formatted_size <= 0 || formatted_size > required) throw std::runtime_error("MODEL_TEMPLATE_UNSUPPORTED");

    const int context_size = std::min(2048, llama_model_n_ctx_train(model.get()));
    const int n = -llama_tokenize(vocab, formatted.data(), formatted_size, nullptr, 0, true, true);
    if (n <= 0 || n > context_size - max_tokens) throw std::runtime_error("CONTEXT_LIMIT");
    std::vector<llama_token> tokens(static_cast<size_t>(n));
    if (llama_tokenize(vocab, formatted.data(), formatted_size, tokens.data(), n, true, true) != n)
        throw std::runtime_error("TOKENIZATION_FAILED");

    auto cp = llama_context_default_params();
    cp.n_ctx = context_size;
    cp.n_batch = std::min(256, context_size);
    cp.n_ubatch = cp.n_batch;
    cp.n_threads = threads;
    cp.n_threads_batch = threads;
    std::unique_ptr<llama_context, decltype(&llama_free)> ctx(llama_init_from_model(model.get(), cp), llama_free);
    if (!ctx) throw std::runtime_error("CONTEXT_INIT_FAILED");
    std::unique_ptr<llama_batch_ext, decltype(&llama_batch_ext_free)> batch(llama_batch_ext_init(ctx.get()), llama_batch_ext_free);
    std::unique_ptr<llama_sampler, decltype(&llama_sampler_free)> sampler(
        llama_sampler_chain_init(llama_sampler_chain_default_params()), llama_sampler_free);
    if (!batch || !sampler) throw std::runtime_error("CONTEXT_INIT_FAILED");
    auto * greedy = llama_sampler_init_greedy();
    if (!greedy) throw std::runtime_error("CONTEXT_INIT_FAILED");
    llama_sampler_chain_add(sampler.get(), greedy);

    for (int pos = 0; pos < n;) {
        const int count = std::min(static_cast<int>(cp.n_batch), n - pos);
        set_batch(batch.get(), tokens.data() + pos, count, pos);
        if (llama_process(ctx.get(), LLAMA_PROCESS_TYPE_DECODE, batch.get()) != 0)
            throw std::runtime_error("DECODE_FAILED");
        pos += count;
    }

    std::string output;
    for (int i = 0; i < max_tokens; ++i) {
        const llama_token token = llama_sampler_sample(sampler.get(), ctx.get(), -1);
        if (token == LLAMA_TOKEN_NULL) throw std::runtime_error("DECODE_FAILED");
        if (llama_vocab_is_eog(vocab, token)) break;
        std::vector<char> piece(256);
        int size = llama_token_to_piece(vocab, token, piece.data(), static_cast<int32_t>(piece.size()), 0, false);
        if (size < 0 && size >= -65536) {
            piece.resize(static_cast<size_t>(-size));
            size = llama_token_to_piece(vocab, token, piece.data(), static_cast<int32_t>(piece.size()), 0, false);
        }
        if (size < 0 || static_cast<size_t>(size) > piece.size() || output.size() + size > 100000)
            throw std::runtime_error("OUTPUT_LIMIT");
        output.append(piece.data(), static_cast<size_t>(size));
        if (i + 1 == max_tokens) break;
        set_batch(batch.get(), &token, 1, n + i);
        if (llama_process(ctx.get(), LLAMA_PROCESS_TYPE_DECODE, batch.get()) != 0)
            throw std::runtime_error("DECODE_FAILED");
    }
    return output;
}
} // namespace

extern "C" JNIEXPORT jboolean JNICALL
Java_com_bilvion_focus_LlamaRuntime_nativeProbe(JNIEnv *, jclass) {
    try {
        initialize();
        return ggml_backend_dev_by_type(GGML_BACKEND_DEVICE_TYPE_CPU) != nullptr ? JNI_TRUE : JNI_FALSE;
    } catch (...) { return JNI_FALSE; }
}

extern "C" JNIEXPORT jbyteArray JNICALL
Java_com_bilvion_focus_LlamaRuntime_nativeGenerate(JNIEnv *env, jclass, jbyteArray path, jbyteArray prompt, jint max_tokens, jint threads) {
    try {
        const std::string model_path = bytes(env, path, 4096);
        const std::string input = bytes(env, prompt, 48000);
        const auto result = generate(model_path, input, max_tokens, threads);
        jbyteArray out = env->NewByteArray(static_cast<jsize>(result.size()));
        if (out && !result.empty()) env->SetByteArrayRegion(out, 0, static_cast<jsize>(result.size()),
            reinterpret_cast<const jbyte *>(result.data()));
        return out;
    } catch (const std::exception &) {
        if (!env->ExceptionCheck()) {
            jclass type = env->FindClass("java/lang/IllegalStateException");
            if (type) env->ThrowNew(type, "LOCAL_GENERATION_FAILED");
        }
    } catch (...) {
        if (!env->ExceptionCheck()) {
            jclass type = env->FindClass("java/lang/IllegalStateException");
            if (type) env->ThrowNew(type, "LOCAL_GENERATION_FAILED");
        }
    }
    return nullptr;
}
